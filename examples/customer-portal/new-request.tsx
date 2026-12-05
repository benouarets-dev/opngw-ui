"use client"

import { PortalNewRequest } from "@/components/opngw/customer-portal"
import { HELP_ARTICLES, HELP_CATEGORIES, wait } from "@/examples/support"

/** The request form alone: type “refund” in the subject to see suggested articles. */
export default function PortalNewRequestExample() {
  return (
    <PortalNewRequest
      categories={HELP_CATEGORIES.map((c) => c.title)}
      articles={HELP_ARTICLES}
      onSubmit={async () => {
        await wait()
        return "#4840"
      }}
      className="w-full"
    />
  )
}
