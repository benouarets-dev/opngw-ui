"use client"

import { ErrorPage } from "@/components/opngw/error-page"

/** 403, 404 and 503 inside the content area of the console. */
export default function ErrorPageInlineCodes() {
  return (
    <div className="grid w-full gap-4 lg:grid-cols-3">
      <ErrorPage code="403" supportHref="#support" />
      <ErrorPage code="404" onBack={() => {}} />
      <ErrorPage code="503" note="Back at 14:00 UTC" onRetry={() => {}} />
    </div>
  )
}
