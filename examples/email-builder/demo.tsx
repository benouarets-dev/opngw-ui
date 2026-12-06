"use client"

import { toast } from "sonner"

import { EmailBuilder } from "@/components/opngw/email-builder"
import {
  EMAIL_TEMPLATES,
  NEWSLETTER_ISSUE_TEMPLATE,
} from "@/components/opngw/email-templates"

/**
 * A newsletter issue in the builder: drag blocks from the palette or reorder them by handle (also
 * by keyboard: Space or Enter, the arrow keys, Space or Enter to drop, Escape to cancel), edit
 * them in the properties panel, undo and redo, switch between desktop and mobile preview, load
 * one of the four starter templates and save the JSON.
 */
export default function EmailBuilderDemo() {
  return (
    <EmailBuilder
      className="w-full"
      defaultValue={NEWSLETTER_ISSUE_TEMPLATE.document}
      templates={EMAIL_TEMPLATES}
      onSave={(doc) =>
        toast.success(`Saved ${doc.blocks.length} blocks as JSON`)
      }
    />
  )
}
