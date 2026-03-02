"use client";

type BottomAiAssistantProps = {
  message: string;
};

export default function BottomAiAssistant({ message }: BottomAiAssistantProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-3 md:bottom-6">
      <div className="pointer-events-auto relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-cyan-400/40 bg-slate-950/80 px-5 py-4 shadow-[0_0_40px_rgba(34,211,238,0.25)] backdrop-blur-xl">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_50%,rgba(34,211,238,0.18),transparent_42%),radial-gradient(circle_at_80%_50%,rgba(56,189,248,0.14),transparent_40%)]" />
        <div className="relative flex flex-col items-center gap-2">
          <div className="liquid-orb">
            <span className="liquid-blob liquid-blob-a" />
            <span className="liquid-blob liquid-blob-b" />
            <span className="liquid-blob liquid-blob-c" />
            <span className="liquid-audio">
              <span className="liquid-bar liquid-bar-1" />
              <span className="liquid-bar liquid-bar-2" />
              <span className="liquid-bar liquid-bar-3" />
              <span className="liquid-bar liquid-bar-4" />
              <span className="liquid-bar liquid-bar-5" />
            </span>
            <span className="liquid-gloss" />
          </div>
          <p className="w-full text-center text-sm text-cyan-50 md:text-base">
            <span className="font-semibold">AI Interview Agent:</span> {message}
          </p>
        </div>
      </div>
    </div>
  );
}
