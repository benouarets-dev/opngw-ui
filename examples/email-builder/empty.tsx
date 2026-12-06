"use client"

import { EmailBuilder } from "@/components/opngw/email-builder"
import { EMAIL_TEMPLATES } from "@/components/opngw/email-templates"

/** An empty email: the canvas invites a first block; the templates menu offers the starters. */
export default function EmailBuilderEmpty() {
  return <EmailBuilder className="w-full" templates={EMAIL_TEMPLATES} />
}
