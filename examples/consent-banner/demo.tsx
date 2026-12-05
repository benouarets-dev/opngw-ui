"use client"

import * as React from "react"

import {
  ConsentBanner,
  type ConsentState,
} from "@/components/opngw/consent-banner"
import { Button } from "@/components/ui/button"

/** The bottom bar (inside this preview): Accept all and Reject all equally prominent, Customize. */
export default function ConsentBannerDemo() {
  const [consent, setConsent] = React.useState<ConsentState | null>(null)
  return (
    <div className="relative flex h-72 w-full items-start justify-center overflow-hidden rounded-xl border bg-muted/30 p-4">
      {consent ? (
        <div className="flex flex-col items-center gap-2 text-sm">
          <p>
            Saved:{" "}
            {Object.entries(consent)
              .filter(([, v]) => v)
              .map(([k]) => k)
              .join(", ")}
          </p>
          <Button variant="outline" size="sm" onClick={() => setConsent(null)}>
            Cookie settings
          </Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Shop page</p>
      )}
      <ConsentBanner
        contained
        open={!consent}
        onSave={setConsent}
        policyHref="#privacy"
      />
    </div>
  )
}
