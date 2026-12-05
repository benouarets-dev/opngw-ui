"use client"

import { EnvEditor } from "@/components/opngw/env-editor"
import { envVariables } from "@/examples/gaps"

/** Paste `KEY=value` lines into a key field, or use "Paste .env", to add many at once. */
export default function EnvEditorDemo() {
  return <EnvEditor defaultValue={envVariables} className="w-full max-w-2xl" />
}
