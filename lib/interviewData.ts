export type InterviewSession = {
  id: string;
  companyName: string;
  role: string;
  jd: string;
  questions: string[];
  questionSettings?: {
    requiresEditor?: boolean;
    starterCode?: string;
  }[];
  durationMinutes: number;
  createdAt: string;
};

const STORAGE_KEY = "iic_interview_sessions";

export const SAMPLE_SESSION_ID = "sample-iic-2026";
export const SAMPLE_DOTNET_SESSION_ID = "sample-dotnet-2026";

export const SAMPLE_SESSION: InterviewSession = {
  id: SAMPLE_SESSION_ID,
  companyName: "IIC Labs",
  role: "Frontend Engineer",
  jd: "Build scalable React and Next.js interfaces, write clean TypeScript, and collaborate with product + backend teams.",
  durationMinutes: 45,
  createdAt: "2026-03-02T00:00:00.000Z",
  questions: [
    "What happens internally when a React component re-renders? Explain reconciliation and keys.",
    "How do you prevent unnecessary re-renders in a large React application?",
    "Write a JavaScript function to reverse a string without using built-in reverse methods, then explain time and space complexity.",
    "What are common causes of memory leaks in React applications?",
    "Explain how you would structure a large-scale React project (folder structure & architecture).",
    "How do you handle global state in your projects? Why did you choose that approach?",
    "Write a function to check whether a string is a palindrome while ignoring spaces, punctuation, and case. Explain your approach.",
    "What is the difference between CSR, SSR, and SSG? When would you use each?",
    "How do you handle API failures and loading states in production apps?",
    "Tell me about a challenging bug you faced in React and how you solved it.",
  ],
  questionSettings: [
    { requiresEditor: false },
    { requiresEditor: false },
    {
      requiresEditor: true,
      starterCode: `function reverseString(input) {
  // TODO: return the reversed string without using split/reverse/join.
}

console.log(reverseString("hello")); // "olleh"`,
    },
    { requiresEditor: false },
    { requiresEditor: false },
    { requiresEditor: false },
    {
      requiresEditor: true,
      starterCode: `function isPalindrome(input) {
  // TODO: ignore spaces/punctuation/case and return true/false.
}

console.log(isPalindrome("A man, a plan, a canal: Panama")); // true`,
    },
    { requiresEditor: false },
    { requiresEditor: false },
    { requiresEditor: false },
  ],
};

export const SAMPLE_DOTNET_SESSION: InterviewSession = {
  id: SAMPLE_DOTNET_SESSION_ID,
  companyName: "IIC Labs",
  role: ".NET Core Backend Engineer",
  jd: "Build resilient .NET Core APIs, design clean architecture, and optimize SQL performance for production systems.",
  durationMinutes: 45,
  createdAt: "2026-03-02T00:00:00.000Z",
  questions: [
    "What is the difference between abstract class and interface in C#? When would you choose each?",
    "Explain the difference between ref and out parameters in C#. Give practical examples.",
    "What is readonly vs const in C#? Mention compile-time and runtime implications.",
    "What is boxing and unboxing in .NET? Why can it affect performance?",
    "What is a delegate in C#? Write a simple example using a custom delegate and invocation.",
    "What is the difference between Task and Thread in .NET? When should each be used?",
    "In SQL, what is the difference between INNER JOIN, LEFT JOIN, and FULL OUTER JOIN?",
    "Write an SQL query to return the second highest salary from an Employees table.",
    "Write an SQL query to find duplicate email values in a Users table with columns (Id, Email).",
    "How do clustered and non-clustered indexes differ, and how do they impact read/write performance?",
  ],
  questionSettings: [
    { requiresEditor: false },
    { requiresEditor: false },
    { requiresEditor: false },
    { requiresEditor: false },
    {
      requiresEditor: true,
      starterCode: `public delegate int MathOperation(int a, int b);

public class Program
{
    static int Add(int x, int y) => x + y;

    public static void Main()
    {
        // TODO: assign delegate and invoke it.
    }
}`,
    },
    { requiresEditor: false },
    { requiresEditor: false },
    {
      requiresEditor: true,
      starterCode: `-- Employees(Id, Name, Salary)
-- TODO: Return the second highest salary.
SELECT 0 AS SecondHighestSalary;`,
    },
    {
      requiresEditor: true,
      starterCode: `-- Users(Id, Email)
-- TODO: Return duplicate email values and their counts.
SELECT Email, COUNT(*) AS DuplicateCount
FROM Users
GROUP BY Email
HAVING COUNT(*) > 1;`,
    },
    { requiresEditor: false },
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
  if (id === SAMPLE_DOTNET_SESSION_ID) {
    return SAMPLE_DOTNET_SESSION;
  }

  const all = readStore();
  return all[id] ?? null;
}
