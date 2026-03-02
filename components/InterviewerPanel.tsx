"use client";

type InterviewerPanelProps = {
  question: string;
  currentIndex: number;
  totalQuestions: number;
  tabWarnings: string[];
  answer: string;
  onAnswerChange: (value: string) => void;
  onPrevious: () => void;
  onNext: () => void;
  isFirst: boolean;
  isLast: boolean;
};

export default function InterviewerPanel({
  question,
  currentIndex,
  totalQuestions,
  tabWarnings,
  answer,
  onAnswerChange,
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

      <div className="space-y-3 overflow-y-auto p-3">
        <div className="rounded-md border border-slate-700 bg-slate-950/60 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-400">
            Question {currentIndex + 1} of {totalQuestions}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-slate-200">{question}</p>
        </div>

        <div className="rounded-md border border-slate-700 bg-slate-950/60 p-3">
          <p className="text-xs uppercase tracking-wide text-slate-400">Your Spoken Answer Notes</p>
          <textarea
            value={answer}
            onChange={(event) => onAnswerChange(event.target.value)}
            placeholder="Capture key points you spoke to the interviewer..."
            className="mt-2 h-28 w-full resize-none rounded-md border border-slate-700 bg-slate-950 p-2 text-sm text-slate-100 outline-none focus:border-sky-500"
          />
        </div>

        <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3">
          <p className="text-xs uppercase tracking-wide text-amber-300">Tab Switch Warnings</p>
          {tabWarnings.length === 0 ? (
            <p className="mt-2 text-sm text-slate-400">No suspicious activity detected.</p>
          ) : (
            <ul className="mt-2 space-y-2 text-sm text-amber-200">
              {tabWarnings.map((warning, idx) => (
                <li key={`${warning}-${idx}`} className="rounded bg-amber-500/10 px-2 py-1">
                  {warning}
                </li>
              ))}
            </ul>
          )}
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
