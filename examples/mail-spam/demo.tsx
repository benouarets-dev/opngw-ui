"use client"

import * as React from "react"

import { MailSpamReport, SpamLists } from "@/components/opngw/mail-spam"
import { gwSpamVerdict } from "@/examples/groupware"

/** A spam score with its rule hits and training buttons, and allow / block lists. */
export default function MailSpamDemo() {
  const [lists, setLists] = React.useState({
    allow: ["@opngw.com"],
    block: ["win@prizes.example"],
  })
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <MailSpamReport verdict={gwSpamVerdict} onTrain={() => {}} />
      <SpamLists allow={lists.allow} block={lists.block} onChange={setLists} />
    </div>
  )
}
