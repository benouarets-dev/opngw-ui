"use client"

import * as React from "react"

import { Rating } from "@/components/opngw/rating"

/**
 * Ten points instead of five with German labels, not clearable; large, and disabled for a
 * review that is already submitted.
 */
export default function RatingVariants() {
  const [score, setScore] = React.useState(7)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Rating
          aria-label="Bewertung"
          max={10}
          value={score}
          onValueChange={setScore}
          clearable={false}
          size="sm"
          labels={{ star: "{value} von {max} Sternen" }}
        />
        <span className="text-sm text-muted-foreground tabular-nums">
          {score}/10
        </span>
      </div>
      <Rating aria-label="Overall" defaultValue={4} size="lg" />
      <Rating aria-label="Submitted rating" defaultValue={2} disabled />
    </div>
  )
}
