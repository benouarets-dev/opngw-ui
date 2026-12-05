"use client"

import * as React from "react"
import { RotateCcwIcon } from "lucide-react"

import { BrowserLiveView } from "@/components/opngw/browser-live-view"
import { Button } from "@/components/ui/button"
import { createMockLiveView, type MockScenario } from "./mock"

const CONSOLE_URL =
  "wss://control.example/api/v1/tenants/acme/applications/shop/environments/production/browser/sessions/4f1c2a9e/live?target=T01&mode=view"
const SIGNED_URL =
  "wss://control.example/api/v1/browser/live/eyJ0IjoiYWNtZSIsInMiOiI0ZjFjMmE5ZSJ9.c2lnbmF0dXJl"

const SCENARIOS: { scenario: MockScenario; title: string; url: string }[] = [
  {
    scenario: "connecting",
    title: "Connecting (no hello yet)",
    url: CONSOLE_URL,
  },
  {
    scenario: "reconnecting",
    title: "Reconnecting with countdown, last frame dimmed",
    url: CONSOLE_URL,
  },
  { scenario: "ended", title: "Ended (BrowserIdle)", url: CONSOLE_URL },
  {
    scenario: "expired",
    title: "Failed: signed link expired",
    url: SIGNED_URL,
  },
]

function Scenario({ scenario, url }: { scenario: MockScenario; url: string }) {
  const [mock] = React.useState(() => createMockLiveView({ scenario }))
  return (
    <BrowserLiveView
      url={url}
      mode="view"
      transport={mock.transport}
      showToolbar={false}
      endedAction={
        <Button
          size="sm"
          variant="outline"
          nativeButton={false}
          render={<a href="#sessions" />}
        >
          Back to sessions
        </Button>
      }
    />
  )
}

/**
 * The connection states against scripted mock sessions: connecting, reconnecting (the tunnel is
 * lost after 2.5 s and every retry is refused, so the countdown runs 1, 2, 4, 8, 15 s), ended
 * with the reason and a link back, and a signed URL refused before the upgrade (link expired,
 * no retry). Replay starts them again.
 */
export default function BrowserLiveViewStates() {
  const [run, setRun] = React.useState(0)
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex justify-end">
        <Button
          size="sm"
          variant="outline"
          onClick={() => setRun((n) => n + 1)}
        >
          <RotateCcwIcon aria-hidden />
          Replay
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {SCENARIOS.map((s) => (
          <figure
            key={`${s.scenario}-${run}`}
            className="flex min-w-0 flex-col gap-2"
          >
            <Scenario scenario={s.scenario} url={s.url} />
            <figcaption className="text-xs text-muted-foreground">
              {s.title}
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}
