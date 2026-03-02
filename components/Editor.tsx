"use client";

import { useState } from "react";

const defaultCode = `function maxSubArrayLen(nums: number[], k: number): number {
  // Explain approach first.
  return 0;
}`;

export default function Editor() {
  const [code, setCode] = useState(defaultCode);

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80">
      <div className="border-b border-slate-800 px-3 py-2 text-sm font-medium text-slate-200">
        Code Editor
      </div>
      <div className="min-h-0 flex-1 p-2">
        <textarea
          value={code}
          onChange={(event) => setCode(event.target.value)}
          spellCheck={false}
          className="h-full w-full resize-none rounded-md border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-100 outline-none focus:border-sky-500"
        />
      </div>
    </div>
  );
}
