"use client";

type InterviewerPanelProps = {
  question: string;
  answer: string;
  isSpeaking: boolean;
  speakDurationMs: number;
  questionAnimationKey: string;
  onPrevious: () => void;
  onNext: () => void;
  isFirst: boolean;
  isLast: boolean;
};

export default function InterviewerPanel({
  question,
  answer,
  isSpeaking,
  speakDurationMs,
  questionAnimationKey,
  onPrevious,
  onNext,
  isFirst,
  isLast,
}: InterviewerPanelProps) {
  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80">
      <div className="border-b border-slate-800 px-3 py-2 text-sm font-medium text-slate-200">
        AI Interviewer
      </div>

      <div className="flex-1 space-y-3 overflow-hidden p-3">
        <div
          key={questionAnimationKey}
          className={`rounded-md border bg-slate-950/60 p-3 question-card-enter ${
            isSpeaking ? "border-cyan-400/60" : "border-slate-700"
          }`}
          style={{ ["--speak-duration" as string]: `${speakDurationMs}ms` }}
        >
          <p className="text-center text-xs uppercase tracking-wide text-slate-400">Interview Question</p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800">
            <span className={`question-audio-progress ${isSpeaking ? "active" : ""}`} />
          </div>
          <p className="mt-2 text-center text-sm leading-relaxed text-slate-200">{question}</p>
        </div>

        <div className="rounded-md border border-slate-700 bg-slate-950/60 p-3">
          <p className="text-center text-xs uppercase tracking-wide text-slate-400">Your Spoken Answer Notes</p>
          <textarea
            value={answer}
            readOnly
            aria-readonly="true"
            placeholder="Capture key points you spoke to the interviewer..."
            className="mt-2 h-28 w-full resize-none rounded-md border border-slate-700 bg-slate-950/70 p-2 text-center text-sm text-slate-200 outline-none cursor-not-allowed"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-slate-800 p-3">
        <button
          onClick={onPrevious}
          disabled={isFirst}
          className="rounded-md border border-slate-700 px-3 py-2 text-sm text-slate-200 transition enabled:hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Previous
        </button>
        <button
          onClick={onNext}
          className="rounded-md border border-sky-500 bg-sky-500/10 px-3 py-2 text-sm font-medium text-sky-200 transition hover:bg-sky-500/20"
        >
          {isLast ? "Finish" : "Next"}
        </button>
      </div>
    </aside>
  );
}
