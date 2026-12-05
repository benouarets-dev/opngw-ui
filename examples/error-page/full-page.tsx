"use client"

import { ErrorPage } from "@/components/opngw/error-page"

/** `layout="page"`: a full 404 with popular pages, built on SectionError. */
export default function ErrorPageFull() {
  return (
    <ErrorPage
      className="w-full"
      code="404"
      layout="page"
      homeHref="#"
      supportHref="#support"
      links={[
        {
          label: "Dashboard",
          href: "#dashboard",
          description: "Your applications",
        },
        {
          label: "Docs",
          href: "#docs",
          description: "Guides and API reference",
        },
        { label: "Status", href: "#status", description: "Is everything up?" },
      ]}
    />
  )
}
