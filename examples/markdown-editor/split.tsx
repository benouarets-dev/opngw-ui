"use client"

import * as React from "react"

import { MarkdownEditor } from "@/components/opngw/markdown-editor"

/** Side by side with a live preview; script and HTML stay text in the preview. */
export default function MarkdownEditorSplit() {
  const [value, setValue] = React.useState(
    "# Comment\n\n1. Plain **Markdown**\n2. <script>alert(1)</script> stays text\n3. [Unsafe link](javascript:alert(1)) is not a link\n\n```sh\npnpm install\n```"
  )
  return (
    <MarkdownEditor
      label="Comment"
      value={value}
      onValueChange={setValue}
      defaultView="split"
      rows={8}
      className="w-full"
    />
  )
}
