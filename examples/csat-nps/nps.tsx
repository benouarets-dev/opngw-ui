"use client"

import { toast } from "sonner"

import { NpsSurvey } from "@/components/opngw/csat-nps"

/** NPS from 0 to 10, coloured detractor, passive and promoter. */
export default function NpsExample() {
  return (
    <NpsSurvey
      onSubmit={(a) => toast(`NPS answer ${a.score}`)}
      className="w-full max-w-lg"
    />
  )
}
