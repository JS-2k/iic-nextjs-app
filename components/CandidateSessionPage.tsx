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
  const spokenQuestionsRef = useRef<Set<string>>(new Set());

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

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }

    const speakKey = `${session.id}:${currentQuestionIndex}`;
    if (spokenQuestionsRef.current.has(speakKey)) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance(
      `Question ${currentQuestionIndex + 1}. ${question}`
    );
    utterance.rate = 0.98;
    utterance.pitch = 1;
    utterance.lang = "en-US";

    spokenQuestionsRef.current.add(speakKey);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);

    return () => {
      window.speechSynthesis.cancel();
    };
  }, [session, question, currentQuestionIndex]);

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

    if (currentQuestionIndex >= session.questions.length - 1) {
      setIsComplete(true);
      return;
    }

    setCurrentQuestionIndex((prev) => prev + 1);
  };

  const onPrevious = () => {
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
            onAnswerChange={(value) =>
              setAnswers((prev) => ({
                ...prev,
                [currentQuestionIndex]: value,
              }))
            }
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
            : `Please answer question ${currentQuestionIndex + 1} clearly before moving to next.`
        }
      />
    </main>
  );
}
