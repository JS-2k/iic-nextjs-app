"use client";

import { useState } from "react";

export default function PseudoPanel() {
  const [notes, setNotes] = useState("");

  return (
    <aside className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80">
      <div className="border-b border-slate-800 px-3 py-2 text-sm font-medium text-slate-200">
        Pseudocode / Notes
      </div>
      <div className="flex-1 p-3">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Write pseudocode, edge cases, and complexity here..."
          className="h-full w-full resize-none rounded-md border border-slate-700 bg-slate-950/70 p-3 text-sm leading-relaxed text-slate-100 outline-none ring-sky-500/50 placeholder:text-slate-500 focus:ring"
        />
      </div>
    </aside>
  );
}
