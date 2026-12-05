"use client"

import { SigningFieldEditor } from "@/components/opngw/signing-field-editor"
import {
  SAMPLE_PDF,
  SAMPLE_RECIPIENTS,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

/**
 * Editing a saved template: the sample's fields are placed from the start and "Detect text
 * tags" is off (`detectTags={false}`), at a smaller zoom.
 */
export default function SigningFieldEditorFromTemplate() {
  return (
    <SigningFieldEditor
      src={SAMPLE_PDF}
      recipients={SAMPLE_RECIPIENTS}
      defaultFields={SAMPLE_TEMPLATE.fields}
      detectTags={false}
      defaultZoom={0.7}
      className="h-[36rem] w-full"
    />
  )
}
