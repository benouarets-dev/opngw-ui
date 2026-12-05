"use client"

import { ErrorPage } from "@/components/opngw/error-page"

/** The in-console 500: retry, back to the dashboard, the request id with a copy button. */
export default function ErrorPageDemo() {
  return (
    <ErrorPage
      className="w-full"
      code="500"
      requestId="req_8f2c1a9e44b0"
      supportHref="#support"
      onRetry={() => {}}
    />
  )
}
