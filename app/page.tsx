 "use client";

import Link from "next/link";
import { useState } from "react";
import { SAMPLE_DOTNET_SESSION_ID, SAMPLE_SESSION_ID } from "@/lib/interviewData";

export default function Home() {
  const [showInterviewPicker, setShowInterviewPicker] = useState(false);

  return (
    <main className="grid min-h-screen place-items-center bg-slate-950 px-4 text-slate-100">
      <div className="w-full max-w-4xl space-y-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6 md:p-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">IIC Interview Platform (Demo)</h1>
          <p className="text-sm text-slate-400">
            Two roles: Company creates interview links, Candidate joins and answers questions one-by-one.
          </p>
        </header>

        <section className="grid gap-4 md:grid-cols-2">
          <Link
            href="/company"
            className="rounded-xl border border-sky-500/40 bg-sky-500/5 p-5 transition hover:bg-sky-500/10"
          >
            <p className="text-xs uppercase tracking-wide text-sky-300">Company</p>
            <h2 className="mt-2 text-xl font-semibold">Create Role, JD, Questions</h2>
            <p className="mt-2 text-sm text-slate-300">
              Build an interview with 10-20+ questions and generate candidate session link.
            </p>
          </Link>

          <button
            type="button"
            onClick={() => setShowInterviewPicker(true)}
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 transition hover:bg-emerald-500/10"
          >
            <p className="text-xs uppercase tracking-wide text-emerald-300">Candidate</p>
            <h2 className="mt-2 text-xl font-semibold">Join Sample Interview</h2>
            <p className="mt-2 text-sm text-slate-300">
              Open an already prepared session to test one-by-one question flow.
            </p>
          </button>
        </section>
      </div>

      {showInterviewPicker ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-cyan-300">Choose Interview Track</p>
                <h2 className="mt-1 text-xl font-semibold text-slate-100">Select Sample Interview</h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInterviewPicker(false)}
                className="rounded-md border border-slate-700 px-2.5 py-1 text-xs text-slate-200 transition hover:bg-slate-800"
              >
                Close
              </button>
            </div>

            <div className="mt-5 grid gap-3">
              <Link
                href={`/candidate/${SAMPLE_SESSION_ID}`}
                className="rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-4 transition hover:bg-cyan-500/20"
              >
                <p className="text-sm font-semibold text-cyan-100">React - Frontend Interview</p>
                <p className="mt-1 text-xs text-slate-300">Existing React interview flow and questions.</p>
              </Link>

              <Link
                href={`/candidate/${SAMPLE_DOTNET_SESSION_ID}`}
                className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-4 transition hover:bg-emerald-500/20"
              >
                <p className="text-sm font-semibold text-emerald-100">.NET Core - Backend Interview</p>
                <p className="mt-1 text-xs text-slate-300">
                  C# core concepts, Task vs Thread, and SQL-focused questions.
                </p>
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}
