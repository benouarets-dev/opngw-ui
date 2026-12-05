"use client"

import { LineItemsEditor } from "@/components/opngw/line-items-editor"
import { SAMPLE_INVOICE_MIXED } from "@/examples/business"

/**
 * In a container narrower than 48rem every position is a card instead of a table row: the
 * description on top, then quantity and unit, price and discount, VAT and total, each with its
 * column name above it. Nothing scrolls sideways; the row menu still moves, duplicates and
 * removes positions.
 */
export default function LineItemsEditorMobile() {
  return (
    <LineItemsEditor
      defaultValue={SAMPLE_INVOICE_MIXED.lines}
      className="w-full max-w-sm"
    />
  )
}
