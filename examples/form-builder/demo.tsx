"use client"

import { FormBuilder } from "@/components/opngw/form-builder"
import { CMS_FORM, CMS_SUBMISSIONS } from "@/examples/cms"

/**
 * The contact form: drag or click fields from the palette, reorder them, edit their settings,
 * try the preview, read submissions (CSV export) and set the spam protection.
 */
export default function FormBuilderDemo() {
  return (
    <FormBuilder
      className="w-full"
      defaultForm={CMS_FORM}
      defaultSubmissions={CMS_SUBMISSIONS}
    />
  )
}
