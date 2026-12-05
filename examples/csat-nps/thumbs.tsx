"use client"

import { toast } from "sonner"

import { CsatSurvey } from "@/components/opngw/csat-nps"

/** Thumbs up or down, submitted on the first click (no comment step). */
export default function CsatThumbs() {
  return (
    <CsatSurvey
      variant="thumbs"
      comment={false}
      question="Did this answer solve your problem?"
      onSubmit={(a) => toast(a.score === 5 ? "👍" : "👎")}
      className="w-full max-w-md"
    />
  )
}
