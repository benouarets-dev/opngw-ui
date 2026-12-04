"use client"

import { FacetSection } from "@/components/opngw/log-facets"

const option = (
  value: string,
  count: number,
  checked = false,
  swatch?: string
) => ({
  value,
  label: value,
  count: String(count),
  href: "#",
  checked,
  swatch,
})

export default function LogFacetsDemo() {
  return (
    <div className="w-64 overflow-hidden rounded-xl border">
      <FacetSection
        title="Status"
        options={[
          option("2xx", 812, false, "var(--success)"),
          option("4xx", 41, false, "var(--warning)"),
          option("5xx", 9, true, "var(--destructive)"),
        ]}
      />
      <FacetSection
        title="Path"
        searchAbove={4}
        options={[
          "/",
          "/api/cart",
          "/api/checkout",
          "/products/42",
          "/search",
        ].map((p, i) => option(p, 200 - i * 30))}
      />
    </div>
  )
}
