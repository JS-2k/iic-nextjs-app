"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { saveSession, type InterviewSession } from "@/lib/interviewData";

const starterQuestions = [
  "Introduce yourself in 2 minutes.",
  "Explain your strongest frontend project.",
  "How do you optimize React rendering?",
  "How do you design reusable components?",
  "How do you handle API errors in UI?",
  "Explain SSR vs CSR in Next.js.",
  "Write logic for longest subarray sum equals k.",
  "How do you test critical UI workflows?",
  "How do you improve accessibility in forms?",
  "How do you debug performance bottlenecks?",
];

function createSessionId() {
  const random = Math.random().toString(36).slice(2, 8);
  return `${Date.now().toString(36)}-${random}`;
}

export default function CompanyPage() {
  const [companyName, setCompanyName] = useState("IIC Labs");
  const [role, setRole] = useState("Frontend Engineer");
  const [jd, setJd] = useState(
    "Build scalable React/Next.js products, own UI architecture, and collaborate with backend teams."
  );
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [questions, setQuestions] = useState(starterQuestions);
  const [error, setError] = useState("");
  const [generatedLink, setGeneratedLink] = useState("");

  const filledCount = useMemo(
    () => questions.map((q) => q.trim()).filter(Boolean).length,
    [questions]
  );

  const updateQuestion = (index: number, value: string) => {
    setQuestions((prev) => prev.map((q, idx) => (idx === index ? value : q)));
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, ""]);
  };

  const removeQuestion = (index: number) => {
    setQuestions((prev) => prev.filter((_, idx) => idx !== index));
  };

  const generateSession = () => {
    const cleanQuestions = questions.map((q) => q.trim()).filter(Boolean);

    if (!companyName.trim() || !role.trim() || !jd.trim()) {
      setError("Company, role, and JD are required.");
      return;
    }

    if (cleanQuestions.length < 10) {
      setError("Add at least 10 questions before generating interview link.");
      return;
    }

    const id = createSessionId();
    const session: InterviewSession = {
      id,
      companyName: companyName.trim(),
      role: role.trim(),
      jd: jd.trim(),
      questions: cleanQuestions,
      durationMinutes,
      createdAt: new Date().toISOString(),
    };

    saveSession(session);
    const link = `${window.location.origin}/candidate/${id}`;
    setGeneratedLink(link);
    setError("");
  };

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-8 text-slate-100 md:px-8">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold">Company Interview Builder</h1>
          <p className="text-sm text-slate-400">
            Create role, JD, and 10-20+ interview questions. Generate a candidate session link.
          </p>
          <p className="text-xs text-amber-300">
            Demo mode: generated links are stored in this browser local storage.
          </p>
        </header>

        <section className="grid gap-4 rounded-xl border border-slate-800 bg-slate-900/70 p-4 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm text-slate-300">Company</span>
            <input
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm text-slate-300">Role</span>
            <input
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-sm text-slate-300">Job Description</span>
            <textarea
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              className="h-28 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-sm text-slate-300">Duration (minutes)</span>
            <input
              type="number"
              min={10}
              max={120}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value) || 45)}
              className="w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
            />
          </label>
        </section>

        <section className="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold">Interview Questions ({filledCount})</h2>
            <button
              onClick={addQuestion}
              className="rounded-md border border-slate-700 px-3 py-2 text-sm hover:bg-slate-800"
            >
              Add Question
            </button>
          </div>

          <div className="space-y-2">
            {questions.map((question, index) => (
              <div key={index} className="flex gap-2">
                <textarea
                  value={question}
                  onChange={(e) => updateQuestion(index, e.target.value)}
                  placeholder={`Question ${index + 1}`}
                  className="h-20 w-full rounded-md border border-slate-700 bg-slate-950 px-3 py-2 text-sm outline-none focus:border-sky-500"
                />
                <button
                  onClick={() => removeQuestion(index)}
                  className="rounded-md border border-rose-500/50 px-3 text-sm text-rose-200 hover:bg-rose-500/10"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          {error ? <p className="text-sm text-rose-300">{error}</p> : null}

          <div className="flex flex-wrap gap-3">
            <button
              onClick={generateSession}
              className="rounded-md border border-sky-500 bg-sky-500/10 px-4 py-2 text-sm font-medium text-sky-200 hover:bg-sky-500/20"
            >
              Generate Candidate Link
            </button>
            <Link
              href="/candidate/sample-iic-2026"
              className="rounded-md border border-emerald-500/50 px-4 py-2 text-sm text-emerald-200 hover:bg-emerald-500/10"
            >
              Open Sample Candidate Session
            </Link>
          </div>

          {generatedLink ? (
            <div className="rounded-md border border-emerald-500/40 bg-emerald-500/10 p-3">
              <p className="text-sm text-emerald-200">Interview link generated:</p>
              <a
                href={generatedLink}
                className="break-all text-sm text-emerald-100 underline underline-offset-2"
              >
                {generatedLink}
              </a>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
