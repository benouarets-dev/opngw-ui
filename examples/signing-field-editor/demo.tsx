"use client"

import * as React from "react"

import type { SigningTemplate } from "@/components/opngw/signed-pdf"
import { SigningFieldEditor } from "@/components/opngw/signing-field-editor"
import { SAMPLE_PDF, SAMPLE_RECIPIENTS } from "@/examples/signing"

/**
 * The sample agreement without fields: drag fields onto it, or press "Detect text tags" to place
 * them from its hidden `{{signature:1}}` tags. The emitted template is shown below.
 */
export default function SigningFieldEditorDemo() {
  const [template, setTemplate] = React.useState<SigningTemplate | null>(null)
  return (
    <div className="flex w-full flex-col gap-3">
      <SigningFieldEditor
        src={SAMPLE_PDF}
        recipients={SAMPLE_RECIPIENTS}
        onChange={setTemplate}
        defaultZoom={0.9}
        className="h-[40rem]"
      />
      <pre className="max-h-48 overflow-auto rounded-lg border bg-muted/40 p-3 text-xs">
        {JSON.stringify(template ?? { version: 1, fields: [] }, null, 2)}
      </pre>
    </div>
  )
}
