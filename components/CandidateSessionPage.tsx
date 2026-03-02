"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import BottomAiAssistant from "@/components/BottomAiAssistant";
import Editor from "@/components/Editor";
import InterviewerPanel from "@/components/InterviewerPanel";
import PseudoPanel from "@/components/PseudoPanel";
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
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

type WindowWithSpeechApi = Window & {
  SpeechRecognition?: SpeechRecognitionCtor;
  webkitSpeechRecognition?: SpeechRecognitionCtor;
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
  const spokenQuestionsRef = useRef<Set<string>>(new Set());
  const transcribedQuestionsRef = useRef<Set<string>>(new Set());
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const stopAudioEngines = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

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
      return;
    }

    if (transcribedQuestionsRef.current.has(questionKey)) {
      return;
    }
    transcribedQuestionsRef.current.add(questionKey);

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

    recognition.onstart = () => {
      setIsListening(true);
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

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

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

  useEffect(() => {
    if (!session || !question) {
      return;
    }

    const speakKey = `${session.id}:${currentQuestionIndex}`;
    if (spokenQuestionsRef.current.has(speakKey)) {
      return;
    }

    if (typeof window === "undefined") {
      return;
    }

    spokenQuestionsRef.current.add(speakKey);

    if (!("speechSynthesis" in window)) {
      startTranscription(currentQuestionIndex, speakKey);
      return;
    }

    stopAudioEngines();

    const utterance = new SpeechSynthesisUtterance(`Question ${currentQuestionIndex + 1}. ${question}`);
    utterance.rate = 0.98;
    utterance.pitch = 1;
    utterance.lang = "en-US";
    utterance.onend = () => {
      startTranscription(currentQuestionIndex, speakKey);
    };
    utterance.onerror = () => {
      startTranscription(currentQuestionIndex, speakKey);
    };

    window.speechSynthesis.speak(utterance);

    return () => {
      stopAudioEngines();
    };
  }, [session, question, currentQuestionIndex]);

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

    if (currentQuestionIndex >= session.questions.length - 1) {
      setIsComplete(true);
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const onPrevious = () => {
    stopAudioWorkflows();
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

  return (
    <main className="h-screen w-screen overflow-hidden bg-slate-950 text-slate-100">
      <header className="flex h-16 items-center justify-between border-b border-slate-800 px-4 md:px-6">
        <div>
          <h1 className="text-lg font-semibold">{session.companyName} Interview</h1>
          <p className="text-xs text-slate-400">Role: {session.role}</p>
        </div>
        <div className="flex items-center gap-3">
          <Timer key={session.id} initialMinutes={session.durationMinutes} />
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

      <section className="grid h-[calc(100vh-11.5rem)] grid-cols-1 gap-3 p-3 md:grid-cols-12">
        <div className="md:col-span-3">
          <InterviewerPanel
            question={question}
            currentIndex={currentQuestionIndex}
            totalQuestions={session.questions.length}
            tabWarnings={tabWarnings}
            answer={answers[currentQuestionIndex] ?? ""}
            onPrevious={onPrevious}
            onNext={onNext}
            isFirst={currentQuestionIndex === 0}
            isLast={currentQuestionIndex === session.questions.length - 1}
          />
        </div>
        <div className="md:col-span-6">
          <Editor />
        </div>
        <div className="md:col-span-3">
          <PseudoPanel />
        </div>
      </section>

      <BottomAiAssistant
        message={
          isComplete
            ? "Interview complete. Thank you, please wait while we prepare feedback."
            : isListening
              ? `Listening to your answer for question ${currentQuestionIndex + 1}...`
              : `Please answer question ${currentQuestionIndex + 1} clearly before moving to next.`
        }
      />
    </main>
  );
}
