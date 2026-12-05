"use client"

import { CommentThread } from "@/components/opngw/comment-thread"

import { NOW, comments, team } from "../page-kit"

/**
 * A thread on an archived deployment: `readOnly` keeps the comments and reactions visible but
 * hides the composer, reply, delete and the reaction picker.
 */
export default function CommentThreadArchived() {
  return (
    <CommentThread
      className="w-full max-w-xl"
      comments={comments}
      me={{ name: team[0].name, email: team[0].email }}
      people={team.map((m) => ({ name: m.name, email: m.email }))}
      now={NOW}
      readOnly
      onAdd={() => {}}
      onReact={() => {}}
      onDelete={() => {}}
    />
  )
}
