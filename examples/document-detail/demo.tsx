"use client"

import {
  DocumentPreview,
  DocumentVersions,
  TagEditor,
} from "@/components/opngw/document-detail"
import { done, versions } from "@/examples/use-cases"

export default function DocumentDetailDemo() {
  return (
    <div className="grid w-full grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1fr)_18rem]">
      <DocumentPreview
        preview={{
          kind: "text",
          label: "Page 1 of 4",
          text: "SUPPLIER AGREEMENT\n\nThis agreement is made between Acme Example Ltd. and Northwind Goods for the supply of stoneware and textiles. Deliveries are made monthly; invoices are due within 30 days.",
        }}
      />
      <div className="flex flex-col gap-6">
        <DocumentVersions versions={versions} />
        <TagEditor tags={["contract", "acme"]} save={done} />
      </div>
    </div>
  )
}
