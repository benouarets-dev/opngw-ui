"use client"

import { LocalizationManager } from "@/components/opngw/localization-manager"
import { CMS_LOCALES, CMS_TRANSLATIONS } from "@/examples/cms"

/**
 * English as the source, German and Austrian German (falling back to German, then English). Click
 * a cell of the matrix to translate that document side by side, then mark it done.
 */
export default function LocalizationManagerDemo() {
  return (
    <LocalizationManager
      className="w-full"
      defaultLocales={CMS_LOCALES}
      defaultDocuments={CMS_TRANSLATIONS}
    />
  )
}
