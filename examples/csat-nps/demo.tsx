"use client"

import { toast } from "sonner"

import { CsatSurvey } from "@/components/opngw/csat-nps"

/** A CSAT survey with stars, then a comment and a thank-you. */
export default function CsatNpsDemo() {
  return (
    <CsatSurvey
      onSubmit={(a) =>
        toast(`CSAT ${a.score}/5${a.comment ? `: ${a.comment}` : ""}`)
      }
      className="w-full max-w-md"
    />
  )
}
