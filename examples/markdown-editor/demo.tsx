"use client"

import { MarkdownEditor } from "@/components/opngw/markdown-editor"

const NOTES = `## Release 4.2

The **checkout rework** ships on _Friday_. See the [runbook](/docs/runbook) first.

- Freeze on Thursday
- Deploy window at 22:00
- Run \`opngw deploy --stage prod\`

> Roll back if the error rate stays above 1 % for five minutes.`

/** Write and Preview tabs; select text and press ⌘B, ⌘I or ⌘K. */
export default function MarkdownEditorDemo() {
  return (
    <MarkdownEditor
      label="Release notes"
      name="notes"
      defaultValue={NOTES}
      className="w-full max-w-2xl"
    />
  )
}
