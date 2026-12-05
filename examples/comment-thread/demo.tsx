"use client"

import * as React from "react"

import {
  CommentThread,
  type ThreadComment,
} from "@/components/opngw/comment-thread"
import { toggleReaction } from "@/components/opngw/reaction-picker"

import { NOW, comments as initial, team } from "../page-kit"

const me = { name: team[0].name, email: team[0].email }
const people = team.slice(1).map((m) => ({ name: m.name, email: m.email }))

/** A thread with replies, @mentions (type @), reactions, delete and resolve. */
export default function CommentThreadDemo() {
  const [comments, setComments] = React.useState<ThreadComment[]>(initial)
  const [resolved, setResolved] = React.useState(false)
  const update = (
    list: ThreadComment[],
    id: string,
    fn: (c: ThreadComment) => ThreadComment | null
  ): ThreadComment[] =>
    list.flatMap((c) => {
      const next = c.id === id ? fn(c) : c
      return next ? [{ ...next, replies: update(next.replies, id, fn) }] : []
    })
  return (
    <CommentThread
      className="w-full max-w-xl"
      comments={comments}
      me={me}
      people={people}
      now={NOW}
      resolved={resolved}
      onResolvedChange={setResolved}
      onAdd={(body, parent) => {
        const c: ThreadComment = {
          id: `c-${Date.now()}`,
          author: me,
          at: new Date(NOW).toISOString(),
          body,
          reactions: [],
          replies: [],
        }
        setComments((list) =>
          parent
            ? update(list, parent, (p) => ({
                ...p,
                replies: [...p.replies, c],
              }))
            : [...list, c]
        )
      }}
      onDelete={(id) => setComments((list) => update(list, id, () => null))}
      onReact={(id, emoji) =>
        setComments((list) =>
          update(list, id, (c) => ({
            ...c,
            reactions: toggleReaction(c.reactions, emoji),
          }))
        )
      }
    />
  )
}
