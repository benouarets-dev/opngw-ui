"use client"

import { CommentThread } from "@/components/opngw/comment-thread"

import { NOW, comments, team } from "../page-kit"

/** A resolved thread: dimmed, no composer, "Reopen" to continue. */
export default function CommentThreadResolved() {
  return (
    <CommentThread
      className="w-full max-w-xl"
      comments={comments}
      me={{ name: team[2].name, email: team[2].email }}
      people={team.map((m) => ({ name: m.name, email: m.email }))}
      now={NOW}
      resolved
      onResolvedChange={() => {}}
      onAdd={() => {}}
    />
  )
}
