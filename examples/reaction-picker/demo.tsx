"use client"

import * as React from "react"

import {
  type Reaction,
  ReactionBar,
  toggleReaction,
} from "@/components/opngw/reaction-picker"

/** Reaction pills with counts; click to toggle yours, the smiley adds one. */
export default function ReactionPickerDemo() {
  const [reactions, setReactions] = React.useState<Reaction[]>([
    {
      emoji: "👍",
      count: 4,
      mine: true,
      users: ["You", "Jonas", "Priya", "Tom"],
    },
    { emoji: "🎉", count: 2, mine: false },
    { emoji: "👀", count: 1, mine: false },
  ])
  return (
    <ReactionBar
      reactions={reactions}
      onToggle={(emoji) => setReactions((r) => toggleReaction(r, emoji))}
    />
  )
}
