"use client"

import { CrmImport } from "@/components/opngw/crm-import"
import {
  EXISTING_CONTACT_KEYS,
  IMPORT_PROPERTIES,
  IMPORT_SAMPLE,
} from "@/examples/crm"

/**
 * Import contacts from CSV: load the sample file (or drop / paste one), check the auto-matched
 * columns, dedupe by email, review the preview with invalid cells, and import.
 */
export default function CrmImportDemo() {
  return (
    <CrmImport
      className="w-full"
      properties={IMPORT_PROPERTIES}
      dedupeKeys={[{ key: "email", label: "Email address" }]}
      existing={EXISTING_CONTACT_KEYS}
      sample={IMPORT_SAMPLE}
      onImport={async (req) => {
        await new Promise((r) => setTimeout(r, 400))
        const updated = req.onDuplicate === "update" ? req.duplicates : 0
        return {
          created: req.records.length - updated,
          updated,
          skipped: req.onDuplicate === "skip" ? req.duplicates : 0,
          errors: [],
        }
      }}
    />
  )
}
