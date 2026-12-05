"use client"

import * as React from "react"

import { MaterialList } from "@/components/opngw/material-list"
import { findByCode, materials, searchArticles } from "@/examples/trades"

/**
 * Search an article (try "pipe" or "RCD") or type a barcode such as `4005176000017` and press
 * Enter; Transfer to quote turns the list into line items.
 */
export default function MaterialListDemo() {
  const [result, setResult] = React.useState("")
  return (
    <div className="grid w-full gap-2">
      <MaterialList
        materials={materials}
        onSearch={searchArticles}
        onLookupCode={findByCode}
        onExport={(items) =>
          setResult(`${items.length} line items handed to the quote builder.`)
        }
      />
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {result}
      </p>
    </div>
  )
}
