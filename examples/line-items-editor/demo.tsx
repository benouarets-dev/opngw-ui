"use client"

import { LineItemsEditor } from "@/components/opngw/line-items-editor"
import { SAMPLE_INVOICE_MIXED, searchArticles } from "@/examples/business"

/**
 * Positions at 19 %, 7 % and 0 % with a heading, a note and a subtotal; drag a grip (or focus it
 * and press ↑ ↓) to reorder, pick articles from the search, switch to gross entry.
 */
export default function LineItemsEditorDemo() {
  return (
    <LineItemsEditor
      name="lines"
      defaultValue={SAMPLE_INVOICE_MIXED.lines}
      onSearchArticles={searchArticles}
      className="w-full"
    />
  )
}
