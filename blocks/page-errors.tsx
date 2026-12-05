"use client"

import * as React from "react"

import { EmptyState } from "@/components/opngw/empty-state"
import { ErrorPage, type ErrorPageCode } from "@/components/opngw/error-page"
import { InlineAlert } from "@/components/opngw/inline-alert"
import { PageHeader } from "@/components/opngw/page-header"
import {
  PageSkeleton,
  type PageSkeletonType,
} from "@/components/opngw/page-skeletons"
import { Button } from "@/components/ui/button"

import { MockConsole } from "./mock"

type View =
  | { kind: "error"; code: ErrorPageCode }
  | {
      kind: "empty"
      variant: "first-use" | "no-results" | "error" | "permission" | "offline"
    }
  | { kind: "loading"; type: PageSkeletonType }

const VIEWS: { label: string; view: View }[] = [
  { label: "403", view: { kind: "error", code: "403" } },
  { label: "404", view: { kind: "error", code: "404" } },
  { label: "500", view: { kind: "error", code: "500" } },
  { label: "503", view: { kind: "error", code: "503" } },
  { label: "First use", view: { kind: "empty", variant: "first-use" } },
  { label: "No results", view: { kind: "empty", variant: "no-results" } },
  { label: "Load error", view: { kind: "empty", variant: "error" } },
  { label: "No permission", view: { kind: "empty", variant: "permission" } },
  { label: "Offline", view: { kind: "empty", variant: "offline" } },
  { label: "Loading list", view: { kind: "loading", type: "list" } },
  { label: "Loading detail", view: { kind: "loading", type: "detail" } },
  { label: "Loading dashboard", view: { kind: "loading", type: "dashboard" } },
]

const EMPTY = {
  "first-use": [
    "No applications yet",
    "Deploy your first application from Git or a template.",
    "New application",
  ],
  "no-results": [
    "No matches",
    "No application matches “billing-v3”.",
    "Clear search",
  ],
  error: [
    "Could not load applications",
    "The control plane did not answer in time.",
    "Try again",
  ],
  permission: [
    "Applications are hidden",
    "Your role does not include this tenant.",
    "Request access",
  ],
  offline: ["You are offline", "Reconnect to see the latest state.", "Retry"],
} as const

/**
 * Every state a console page can be in besides "ready": the error pages 403, 404, 500 and 503, the
 * empty states (first use, no results, load error, permission, offline) and the loading
 * skeletons of the main page types; pick one above the content.
 */
export default function PageErrorsBlock() {
  const [index, setIndex] = React.useState(2)
  const view = VIEWS[index].view
  return (
    <MockConsole pathname="/t/acme-production/applications">
      <PageHeader
        title="Applications"
        description="Pick a state to preview."
        variant="compact"
      />
      <div role="group" aria-label="State" className="flex flex-wrap gap-1">
        {VIEWS.map((v, i) => (
          <Button
            key={v.label}
            size="xs"
            variant={i === index ? "default" : "outline"}
            aria-pressed={i === index}
            onClick={() => setIndex(i)}
          >
            {v.label}
          </Button>
        ))}
      </div>
      {view.kind === "error" && (
        <>
          {view.code === "503" && (
            <InlineAlert tone="info" variant="accent" title="Maintenance">
              Deployments keep running; the console is read-only until 14:00
              UTC.
            </InlineAlert>
          )}
          <ErrorPage
            code={view.code}
            requestId={view.code === "500" ? "req_8f2c1a9e44b0" : undefined}
            supportHref="#"
            note={view.code === "503" ? "Back at 14:00 UTC" : undefined}
            onRetry={
              view.code === "500" || view.code === "503" ? () => {} : undefined
            }
          />
        </>
      )}
      {view.kind === "empty" && (
        <EmptyState
          variant={view.variant}
          title={EMPTY[view.variant][0]}
          description={EMPTY[view.variant][1]}
          className="min-h-80"
        >
          <Button
            variant={view.variant === "first-use" ? "default" : "outline"}
          >
            {EMPTY[view.variant][2]}
          </Button>
        </EmptyState>
      )}
      {view.kind === "loading" && (
        <PageSkeleton type={view.type} header={false} />
      )}
    </MockConsole>
  )
}
