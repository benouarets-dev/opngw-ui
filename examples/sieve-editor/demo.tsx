"use client"

import * as React from "react"

import { SieveEditor } from "@/components/opngw/sieve-editor"
import { mailFolders, mailLabels, mailRules } from "@/examples/mail"

/** Rules in the builder generate Sieve next to them; "Sieve code" edits the script by hand. */
export default function SieveEditorDemo() {
  const [rules, setRules] = React.useState(mailRules)
  const [script, setScript] = React.useState<string>()
  return (
    <SieveEditor
      rules={rules}
      onRulesChange={setRules}
      script={script}
      onScriptChange={setScript}
      vacation={{
        enabled: true,
        start: "2026-12-21",
        end: "2027-01-04",
        subject: "Out of office",
        message: "Back on January 4.",
        interval: 4,
      }}
      from="ada@opngw.com"
      folders={mailFolders.flatMap((f) => [f, ...(f.children ?? [])])}
      mailLabels={mailLabels}
      className="w-full"
    />
  )
}
