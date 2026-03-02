"use client";

import dynamic from "next/dynamic";

const CandidateSessionPage = dynamic(() => import("@/components/CandidateSessionPage"), {
  ssr: false,
});

export default function CandidateRoutePage() {
  return <CandidateSessionPage />;
}
