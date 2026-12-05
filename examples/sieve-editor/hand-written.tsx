"use client"

import * as React from "react"

import { SieveEditor } from "@/components/opngw/sieve-editor"

const SCRIPT = `require ["fileinto", "imap4flags"];

# Invoices from the bookkeeping tool go to Receipts, flagged.
if address :domain :is "from" "ledgerly.example" {
  addflag "\\\\Flagged";
  fileinto "Receipts";
  stop;
}

# Unclosed block: the linter points at it.
if header :contains "subject" "[status]" {
  fileinto "Status";
`

/**
 * A script written by hand with no rules behind it: the notice says it diverged from the
 * builder, and "Sieve code" shows the unclosed block the linter found.
 */
export default function SieveEditorHandWritten() {
  const [script, setScript] = React.useState(SCRIPT)
  return (
    <SieveEditor
      rules={[]}
      onRulesChange={() => {}}
      script={script}
      onScriptChange={setScript}
      folders={[
        { id: "receipts", name: "Receipts" },
        { id: "status", name: "Status" },
      ]}
      className="w-full"
    />
  )
}
