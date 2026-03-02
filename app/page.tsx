import Link from "next/link";

export default function Home() {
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

          <Link
            href="/candidate/sample-iic-2026"
            className="rounded-xl border border-emerald-500/40 bg-emerald-500/5 p-5 transition hover:bg-emerald-500/10"
          >
            <p className="text-xs uppercase tracking-wide text-emerald-300">Candidate</p>
            <h2 className="mt-2 text-xl font-semibold">Join Sample Interview</h2>
            <p className="mt-2 text-sm text-slate-300">
              Open an already prepared session to test one-by-one question flow.
            </p>
          </Link>
        </section>
      </div>
    </main>
  );
}
