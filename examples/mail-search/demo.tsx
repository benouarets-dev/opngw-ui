"use client"

import * as React from "react"

import { MailSearch, type MailQuery } from "@/components/opngw/mail-search"
import { mailLabels } from "@/examples/mail"

/**
 * Type `from:grace has:attachment ` – finished operators turn into chips; `label:` completes
 * label names; the sliders open the options. Enter shows what `parseMailQuery()` returns.
 */
export default function MailSearchDemo() {
  const [result, setResult] = React.useState<MailQuery>()
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <MailSearch
        defaultValue='from:grace subject:"q1 planning" '
        mailLabels={mailLabels}
        onSearch={(_, parsed) => setResult(parsed)}
      />
      <pre className="max-h-64 overflow-auto rounded-lg bg-muted p-3 text-xs">
        {result ? JSON.stringify(result, null, 2) : "Press Enter to parse."}
      </pre>
    </div>
  )
}
