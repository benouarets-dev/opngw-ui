"use client"

import { toast } from "sonner"

import { CsatSurvey } from "@/components/opngw/csat-nps"

/** Five faces from very unhappy to very happy. */
export default function CsatEmoji() {
  return (
    <CsatSurvey
      variant="emoji"
      onSubmit={(a) => toast(`CSAT ${a.score}/5`)}
      className="w-full max-w-md"
    />
  )
}
