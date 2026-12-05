"use client"

import * as React from "react"

import { MentionTextarea } from "@/components/opngw/comment-thread"

import { team } from "../page-kit"

/** The mention field on its own: type @ and a name, ↑ ↓ and Enter to insert. */
export default function CommentThreadMentionField() {
  const [value, setValue] = React.useState("Thanks @")
  return (
    <div className="flex w-full max-w-md flex-col gap-2 pb-48">
      <MentionTextarea
        label="Message"
        people={team.map((m) => ({ name: m.name, email: m.email }))}
        value={value}
        onChange={setValue}
      />
      <p className="text-xs text-muted-foreground">{value.length} characters</p>
    </div>
  )
}
