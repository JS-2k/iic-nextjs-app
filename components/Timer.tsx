"use client";

import { useEffect, useState } from "react";

type TimerProps = {
  initialMinutes?: number;
  active?: boolean;
};

export default function Timer({ initialMinutes = 30, active = true }: TimerProps) {
  const [secondsLeft, setSecondsLeft] = useState(initialMinutes * 60);

  useEffect(() => {
    if (!active) {
      return;
    }

    const timerId = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);

    return () => clearInterval(timerId);
  }, [active]);

  const minutes = Math.floor(secondsLeft / 60)
    .toString()
    .padStart(2, "0");
  const seconds = (secondsLeft % 60).toString().padStart(2, "0");
  const isLow = secondsLeft <= 300;

  return (
    <div
      className={`rounded-md border px-3 py-2 text-sm font-semibold ${
        isLow
          ? "border-rose-500/50 bg-rose-500/10 text-rose-200"
          : "border-slate-700 bg-slate-900 text-slate-100"
      }`}
      aria-live="polite"
    >
      {minutes}:{seconds}
    </div>
  );
}
