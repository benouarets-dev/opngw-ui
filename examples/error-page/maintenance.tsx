"use client"

import { ErrorPage } from "@/components/opngw/error-page"

/** The full-page 503 maintenance notice with the time it ends. */
export default function ErrorPageMaintenance() {
  return (
    <ErrorPage
      className="w-full"
      code="503"
      layout="page"
      note="Back at 14:00 UTC"
    />
  )
}
