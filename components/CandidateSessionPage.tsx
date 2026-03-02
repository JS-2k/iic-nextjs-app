"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import BottomAiAssistant from "@/components/BottomAiAssistant";
import Editor from "@/components/Editor";
import InterviewerPanel from "@/components/InterviewerPanel";
import TabWarningsPanel from "@/components/TabWarningsPanel";
import Timer from "@/components/Timer";
import { getSessionById } from "@/lib/interviewData";

type SpeechRecognitionAlternativeLike = {
  transcript: string;
};

type SpeechRecognitionResultLike = {
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
};

type SpeechRecognitionResultListLike = {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
};

type SpeechRecognitionEventLike = {
  results: SpeechRecognitionResultListLike;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

type WindowWithSpeechApi = Window & {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
};

const DEFAULT_EDITOR_SNIPPET = `// Add example code, tradeoffs, and edge cases here.`;
const PRE_START_SECONDS = 8;

const PREFERRED_VOICE_HINTS = [
  "natural",
  "neural",
  "aria",
  "samantha",
  "google us english",
  "microsoft zira",
  "alloy",
];

const choosePleasantVoice = (voices: SpeechSynthesisVoice[]) => {
  if (voices.length === 0) {
    return null;
  }

  const scored = voices
    .map((voice) => {
      const lower = `${voice.name} ${voice.lang}`.toLowerCase();
      const hintScore = PREFERRED_VOICE_HINTS.reduce(
        (score, hint) => (lower.includes(hint) ? score + 3 : score),
        0,
      );
      const englishScore = lower.includes("en-us") || lower.includes("en_us") ? 2 : lower.includes("en") ? 1 : 0;
      const localScore = voice.localService ? 1 : 0;
      return { voice, score: hintScore + englishScore + localScore };
    })
    .sort((a, b) => b.score - a.score);

  return scored[0]?.voice ?? null;
};

const estimateSpeechDurationMs = (text: string) => {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.min(10000, Math.max(2500, words * 360));
};

export default function CandidateSessionPage() {
  const params = useParams<{ sessionId: string }>();
  const sessionId = params?.sessionId;

  const session = useMemo(() => {
    if (!sessionId) {
      return null;
    }

    return getSessionById(sessionId);
  }, [sessionId]);

  const [tabWarnings, setTabWarnings] = useState<string[]>([]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isQuestionSpeaking, setIsQuestionSpeaking] = useState(false);
  const [speakDurationMs, setSpeakDurationMs] = useState(3000);
  const [questionTransitionKey, setQuestionTransitionKey] = useState("q-0");
  const [codeByQuestion, setCodeByQuestion] = useState<Record<number, string>>({});
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [hasInterviewStarted, setHasInterviewStarted] = useState(false);
  const [startCountdown, setStartCountdown] = useState(PRE_START_SECONDS);
  const [micError, setMicError] = useState<string | null>(null);
  const [preferredVoice, setPreferredVoice] = useState<SpeechSynthesisVoice | null>(null);
  const spokenQuestionsRef = useRef<Set<string>>(new Set());
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const activeTranscriptionKeyRef = useRef<string | null>(null);
  const currentQuestionIndexRef = useRef(0);
  const isCompleteRef = useRef(false);
  const hasInterviewStartedRef = useRef(false);

  const stopAudioEngines = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    activeTranscriptionKeyRef.current = null;

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors from aborted sessions.
      }
      recognitionRef.current = null;
    }
  };

  const stopAudioWorkflows = () => {
    stopAudioEngines();
    setIsListening(false);
  };

  const startTranscription = (questionIndex: number, questionKey: string) => {
    if (typeof window === "undefined") {
      return;
    }

    const speechWindow = window as WindowWithSpeechApi;
    const SpeechRecognitionCtor =
      speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;

    if (!SpeechRecognitionCtor) {
      setMicError("Speech recognition is not supported in this browser.");
      return;
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors from stale instances.
      }
      recognitionRef.current = null;
    }

    const recognition = new SpeechRecognitionCtor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    activeTranscriptionKeyRef.current = questionKey;
    setMicError(null);

    recognition.onstart = () => {
      setIsListening(true);
      setMicError(null);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let nextTranscript = "";

      for (let i = 0; i < event.results.length; i += 1) {
        nextTranscript += `${event.results[i][0].transcript} `;
      }

      const normalized = nextTranscript.trim();
      setAnswers((prev) => ({
        ...prev,
        [questionIndex]: normalized,
      }));
    };

    recognition.onerror = (event: { error?: string }) => {
      setIsListening(false);
      const code = event?.error ?? "";
      if (code === "not-allowed" || code === "service-not-allowed") {
        setMicError("Microphone permission is blocked. Please allow mic access and click Retry Mic.");
        return;
      }
      if (code === "audio-capture") {
        setMicError("No microphone was detected. Check your input device and click Retry Mic.");
        return;
      }
      if (code === "no-speech") {
        setMicError("No speech detected. Speak clearly and click Retry Mic.");
        return;
      }
      setMicError("Mic connection failed. Click Retry Mic.");
    };

    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }

      const shouldRestart =
        activeTranscriptionKeyRef.current === questionKey &&
        currentQuestionIndexRef.current === questionIndex &&
        hasInterviewStartedRef.current &&
        !isCompleteRef.current;

      if (shouldRestart) {
        window.setTimeout(() => {
          startTranscription(questionIndex, questionKey);
        }, 180);
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setMicError("Could not start microphone. Click Retry Mic.");
    }
  };

  useEffect(() => {
    if (hasInterviewStarted) {
      return;
    }

    const countdownId = setInterval(() => {
      setStartCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(countdownId);
          setHasInterviewStarted(true);
          return 0;
        }

        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(countdownId);
    };
  }, [hasInterviewStarted]);

  useEffect(() => {
    currentQuestionIndexRef.current = currentQuestionIndex;
  }, [currentQuestionIndex]);

  useEffect(() => {
    isCompleteRef.current = isComplete;
  }, [isComplete]);

  useEffect(() => {
    hasInterviewStartedRef.current = hasInterviewStarted;
  }, [hasInterviewStarted]);

  useEffect(() => {
    const markFullscreen = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const onVisibility = () => {
      if (document.hidden) {
        const stamp = new Date().toLocaleTimeString();
        setTabWarnings((prev) => [`Tab switch detected at ${stamp}`, ...prev].slice(0, 5));
      }
    };

    document.addEventListener("fullscreenchange", markFullscreen);
    document.addEventListener("visibilitychange", onVisibility);
    markFullscreen();

    return () => {
      document.removeEventListener("fullscreenchange", markFullscreen);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const question = useMemo(() => {
    if (!session) {
      return "";
    }
    return session.questions[currentQuestionIndex] ?? "";
  }, [session, currentQuestionIndex]);

  const currentQuestionSetting = useMemo(() => {
    if (!session?.questionSettings) {
      return undefined;
    }

    return session.questionSettings[currentQuestionIndex];
  }, [session, currentQuestionIndex]);

  const showEditor = Boolean(currentQuestionSetting?.requiresEditor);

  const currentEditorCode = useMemo(() => {
    const saved = codeByQuestion[currentQuestionIndex];
    if (typeof saved === "string") {
      return saved;
    }

    return currentQuestionSetting?.starterCode ?? DEFAULT_EDITOR_SNIPPET;
  }, [codeByQuestion, currentQuestionIndex, currentQuestionSetting]);

  const onEditorChange = (value: string) => {
    setCodeByQuestion((prev) => ({
      ...prev,
      [currentQuestionIndex]: value,
    }));
  };

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const updateVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      setPreferredVoice(choosePleasantVoice(voices));
    };

    updateVoices();
    window.speechSynthesis.onvoiceschanged = updateVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  useEffect(() => {
    if (!hasInterviewStarted || !session || !question) {
      return;
    }

    const speakKey = `${session.id}:${currentQuestionIndex}`;
    if (spokenQuestionsRef.current.has(speakKey)) {
      startTranscription(currentQuestionIndex, speakKey);
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    spokenQuestionsRef.current.add(speakKey);
    setQuestionTransitionKey(`${speakKey}-${Date.now()}`);
    const estimated = estimateSpeechDurationMs(question);
    setSpeakDurationMs(estimated);

    if (!("speechSynthesis" in window)) {
      setIsQuestionSpeaking(false);
      startTranscription(currentQuestionIndex, speakKey);
      return;
    }

    stopAudioEngines();
    setIsQuestionSpeaking(true);

    const utterance = new SpeechSynthesisUtterance(question);
    utterance.rate = 0.92;
    utterance.pitch = 1.04;
    utterance.volume = 1;
    utterance.lang = "en-US";
    if (preferredVoice) {
      utterance.voice = preferredVoice;
      utterance.lang = preferredVoice.lang || "en-US";
    }
    utterance.onend = () => {
      setIsQuestionSpeaking(false);
      startTranscription(currentQuestionIndex, speakKey);
    };
    utterance.onerror = () => {
      setIsQuestionSpeaking(false);
      startTranscription(currentQuestionIndex, speakKey);
    };

    window.speechSynthesis.speak(utterance);

    return () => {
      setIsQuestionSpeaking(false);
      stopAudioEngines();
    };
  }, [hasInterviewStarted, session, question, currentQuestionIndex, preferredVoice]);

  const retryMic = () => {
    if (!session || !hasInterviewStarted) {
      return;
    }
    const speakKey = `${session.id}:${currentQuestionIndex}`;
    stopAudioWorkflows();
    startTranscription(currentQuestionIndex, speakKey);
  };

  useEffect(() => {
    return () => {
      stopAudioEngines();
    };
  }, []);

  const enterFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    }
  };

  const onNext = () => {
    if (!session) {
      return;
    }

    stopAudioWorkflows();
    setIsQuestionSpeaking(false);

    if (currentQuestionIndex >= session.questions.length - 1) {
      setIsComplete(true);
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const onPrevious = () => {
    stopAudioWorkflows();
    setIsQuestionSpeaking(false);
    setCurrentQuestionIndex((prev) => (prev > 0 ? prev - 1 : 0));
  };

  if (!session) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6 text-slate-100">
        <div className="max-w-lg rounded-xl border border-slate-800 bg-slate-900/70 p-6 text-center">
          <h1 className="text-xl font-semibold">Session Not Found</h1>
          <p className="mt-2 text-sm text-slate-400">
            This interview link is not available in this browser storage.
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <Link href="/company" className="rounded-md border border-sky-500 px-4 py-2 text-sm text-sky-200">
              Go to Company Builder
            </Link>
            <Link
              href="/candidate/sample-iic-2026"
              className="rounded-md border border-emerald-500 px-4 py-2 text-sm text-emerald-200"
            >
              Open Sample Session
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (isComplete) {
    return (
      <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_12%_16%,rgba(14,165,233,0.2),transparent_30%),radial-gradient(circle_at_86%_82%,rgba(56,189,248,0.16),transparent_34%),#020617] p-6 text-slate-100">
        <div className="w-full max-w-2xl rounded-2xl border border-cyan-500/30 bg-slate-950/80 p-8 text-center shadow-[0_0_60px_rgba(14,165,233,0.2)]">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Interview Submitted</p>
          <h1 className="mt-3 text-2xl font-semibold text-slate-100 md:text-3xl">
            Your interview report has been sent successfully.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 md:text-base">
            Thank you for completing the interview for the {session.role} role. The {session.companyName} hiring team
            will review your responses and contact you with the next steps.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-md border border-cyan-500/60 bg-cyan-500/10 px-5 py-2.5 text-sm font-medium text-cyan-100 transition hover:bg-cyan-500/20"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen w-screen overflow-hidden bg-[radial-gradient(circle_at_12%_16%,rgba(14,165,233,0.2),transparent_30%),radial-gradient(circle_at_86%_82%,rgba(56,189,248,0.16),transparent_34%),#020617] text-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-slate-800 px-4 md:px-6">
        <div>
          <h1 className="text-lg font-semibold">{session.companyName} Interview</h1>
          <p className="text-xs text-slate-400">Role: {session.role}</p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-md border border-rose-500/60 bg-rose-500/10 px-3 py-2 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
          >
            Exit
          </Link>
          <button
            onClick={() => setIsNotesOpen((prev) => !prev)}
            aria-label={isNotesOpen ? "Close notes panel" : "Open notes panel"}
            className="inline-flex items-center justify-center rounded-md border border-cyan-500/60 bg-cyan-500/10 p-2.5 text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.9">
              <path d="M7 4h10a2 2 0 0 1 2 2v13H5V6a2 2 0 0 1 2-2Z" />
              <path d="M9 8h6M9 12h6M9 16h4" />
            </svg>
          </button>
          <Timer key={session.id} initialMinutes={session.durationMinutes} active={hasInterviewStarted} />
          {!isFullscreen ? (
            <button
              onClick={enterFullscreen}
              className="rounded-md border border-sky-500 px-3 py-2 text-sm font-medium text-sky-300 transition hover:bg-sky-500/10"
            >
              Enter Fullscreen
            </button>
          ) : (
            <span className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-300">
              Fullscreen Active
            </span>
          )}
        </div>
      </header>

      <section
        className={`mx-auto grid h-[calc(100vh-13rem)] w-full max-w-[1500px] grid-cols-1 gap-3 p-3 pb-32 md:grid-cols-12 ${
          isNotesOpen ? "md:pr-[25rem]" : ""
        }`}
      >
        <div className="min-h-0 md:col-span-3">
          <TabWarningsPanel warnings={tabWarnings} />
        </div>

        <div className={`min-h-0 ${showEditor ? "md:col-span-4" : "md:col-span-6"}`}>
          <InterviewerPanel
            question={question}
            answer={answers[currentQuestionIndex] ?? ""}
            micError={micError}
            onRetryMic={retryMic}
            isSpeaking={isQuestionSpeaking}
            speakDurationMs={speakDurationMs}
            questionAnimationKey={questionTransitionKey}
            onPrevious={onPrevious}
            onNext={onNext}
            isFirst={currentQuestionIndex === 0}
            isLast={currentQuestionIndex === session.questions.length - 1}
          />
        </div>
        {showEditor ? (
          <div className="min-h-0 md:col-span-5">
            <Editor
              title="Code Editor (Only For This Question)"
              code={currentEditorCode}
              onCodeChange={onEditorChange}
            />
          </div>
        ) : (
          <div className="hidden md:col-span-3 md:block" />
        )}
      </section>

      {isNotesOpen ? (
        <aside className="fixed right-3 top-20 z-40 h-[calc(100vh-11.5rem)] w-[min(24rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-cyan-500/40 bg-slate-950/95 shadow-[0_0_36px_rgba(14,165,233,0.25)] backdrop-blur">
          <div className="flex items-center justify-between border-b border-slate-800 px-3 py-2">
            <p className="text-sm font-medium text-cyan-100">Notes</p>
            <button
              onClick={() => setIsNotesOpen(false)}
              className="rounded-md border border-slate-700 px-2 py-1 text-xs text-slate-200 transition hover:bg-slate-800"
            >
              Close
            </button>
          </div>
          <div className="h-[calc(100%-2.5rem)] p-3">
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Write your pseudocode, thoughts, and edge cases here..."
              className="h-full w-full resize-none rounded-md border border-slate-700 bg-slate-950/70 p-3 text-sm leading-relaxed text-slate-100 outline-none ring-cyan-500/50 placeholder:text-slate-500 focus:ring"
            />
          </div>
        </aside>
      ) : null}

      {!hasInterviewStarted ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/90 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-cyan-500/40 bg-slate-950/90 p-8 text-center shadow-[0_0_56px_rgba(14,165,233,0.25)]">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Get Ready</p>
            <h2 className="mt-3 text-2xl font-semibold text-slate-100">Interview is about to start</h2>
            <p className="mt-2 text-sm text-slate-300">Please stay on this tab and prepare your setup.</p>
            <p className="mt-6 text-5xl font-bold text-cyan-200">{startCountdown}</p>
          </div>
        </div>
      ) : null}

      <BottomAiAssistant
        message={
          isComplete
            ? "Interview complete. Thank you, please wait while we prepare feedback."
            : !hasInterviewStarted
              ? `Interview will start in ${startCountdown} seconds.`
            : isQuestionSpeaking
              ? "Presenting the next question. Listen carefully before answering."
            : isListening
              ? "Listening to your answer..."
              : "Please answer clearly before moving to the next question."
        }
      />
    </main>
  );
}
