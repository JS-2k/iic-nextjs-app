"use client";

type EditorProps = {
  code: string;
  onCodeChange: (value: string) => void;
  title?: string;
};

export default function Editor({ code, onCodeChange, title = "Code Editor" }: EditorProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-900/80">
      <div className="border-b border-slate-800 px-3 py-2 text-sm font-medium text-slate-200">
        {title}
      </div>
      <div className="min-h-0 flex-1 p-2">
        <textarea
          value={code}
          onChange={(event) => onCodeChange(event.target.value)}
          spellCheck={false}
          placeholder="// Use this space to explain with code examples."
          className="h-full w-full resize-none rounded-md border border-slate-700 bg-slate-950 p-3 font-mono text-sm text-slate-100 outline-none focus:border-sky-500"
        />
      </div>
    </div>
  );
}
