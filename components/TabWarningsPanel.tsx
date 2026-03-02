"use client";

type TabWarningsPanelProps = {
  warnings: string[];
};

export default function TabWarningsPanel({ warnings }: TabWarningsPanelProps) {
  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-lg border border-amber-500/30 bg-slate-900/80">
      <div className="border-b border-amber-500/20 px-3 py-2 text-sm font-medium text-amber-200">
        Tab Switch Warnings
      </div>

      <div className="h-full p-3">
        <div className="h-full overflow-y-auto pr-1">
          {warnings.length === 0 ? (
            <p className="text-left text-sm text-slate-400">No suspicious activity detected.</p>
          ) : (
            <ul className="space-y-2 text-left text-sm text-amber-200">
              {warnings.map((warning, idx) => (
                <li key={`${warning}-${idx}`} className="rounded bg-amber-500/10 px-2 py-1">
                  {warning}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}
