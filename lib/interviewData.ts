export type InterviewSession = {
  id: string;
  companyName: string;
  role: string;
  jd: string;
  questions: string[];
  durationMinutes: number;
  createdAt: string;
};

const STORAGE_KEY = "iic_interview_sessions";

export const SAMPLE_SESSION_ID = "sample-iic-2026";

export const SAMPLE_SESSION: InterviewSession = {
  id: SAMPLE_SESSION_ID,
  companyName: "IIC Labs",
  role: "Frontend Engineer",
  jd: "Build scalable React and Next.js interfaces, write clean TypeScript, and collaborate with product + backend teams.",
  durationMinutes: 45,
  createdAt: "2026-03-02T00:00:00.000Z",
  questions: [
    "Tell me about your most recent frontend project and your direct contributions.",
    "How do you structure a Next.js app for maintainability as it grows?",
    "Implement longest subarray sum equals k, then explain time complexity.",
    "When would you choose server components vs client components in Next.js?",
    "How do you prevent unnecessary re-renders in a complex React screen?",
    "Design a reusable form validation strategy for large products.",
    "How do you handle authentication state securely in a browser app?",
    "What is your debugging workflow when production UI breaks only for some users?",
    "How would you improve accessibility for a dashboard with heavy data tables?",
    "If API latency spikes, what UI and architecture changes would you make?",
  ],
};

function readStore(): Record<string, InterviewSession> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as Record<string, InterviewSession>;
    return parsed ?? {};
  } catch {
    return {};
  }
}

function writeStore(data: Record<string, InterviewSession>) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function saveSession(session: InterviewSession) {
  const all = readStore();
  all[session.id] = session;
  writeStore(all);
}

export function getSessionById(id: string): InterviewSession | null {
  if (id === SAMPLE_SESSION_ID) {
    return SAMPLE_SESSION;
  }

  const all = readStore();
  return all[id] ?? null;
}
