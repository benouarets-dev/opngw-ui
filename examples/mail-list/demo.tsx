"use client"

import * as React from "react"

import { MailList, type MailListDensity } from "@/components/opngw/mail-list"
import { Button } from "@/components/ui/button"
import { MAIL_NOW, mailLabels, mailMe, mailSummaries } from "@/examples/mail"

/**
 * The inbox of the mock mailbox: click to open, ⌘/Ctrl-click or the checkboxes (with Shift for
 * a range) to select, hover a row for its actions, arrow keys to move. Rows are draggable.
 */
export default function MailListDemo() {
  const [threads, setThreads] = React.useState(mailSummaries)
  const [selected, setSelected] = React.useState<string[]>([])
  const [active, setActive] = React.useState<string>()
  const [open, setOpen] = React.useState<string>()
  const [density, setDensity] = React.useState<MailListDensity>("comfortable")
  return (
    <MailList
      threads={threads}
      mailLabels={mailLabels}
      activeId={active}
      onActiveChange={setActive}
      openId={open}
      onOpen={setOpen}
      selected={selected}
      onSelectedChange={setSelected}
      onAction={(action, ids) =>
        setThreads((all) =>
          ["archive", "delete", "spam"].includes(action)
            ? all.filter((t) => !ids.includes(t.id))
            : all.map((t) =>
                ids.includes(t.id)
                  ? {
                      ...t,
                      unread:
                        action === "read"
                          ? false
                          : action === "unread"
                            ? true
                            : t.unread,
                      starred:
                        action === "star"
                          ? true
                          : action === "unstar"
                            ? false
                            : t.starred,
                    }
                  : t
              )
        )
      }
      onSnooze={(ids) =>
        setThreads((all) => all.filter((t) => !ids.includes(t.id)))
      }
      density={density}
      locale="en-GB"
      now={MAIL_NOW}
      me={mailMe.email}
      toolbar={
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            setDensity((d) => (d === "compact" ? "comfortable" : "compact"))
          }
        >
          {density === "compact" ? "Comfortable" : "Compact"}
        </Button>
      }
      className="h-[32rem] w-full rounded-xl border"
    />
  )
}
