"use client"

import * as React from "react"

import { ConsentBanner } from "@/components/opngw/consent-banner"
import { Button } from "@/components/ui/button"

/** A card in the bottom-right corner with a dismiss ×. */
export default function BoxBanner() {
  const [open, setOpen] = React.useState(true)
  return (
    <div className="relative h-96 w-full overflow-hidden rounded-xl border bg-muted/30 p-4">
      {!open && (
        <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
          Show again
        </Button>
      )}
      <ConsentBanner
        contained
        variant="box"
        position="bottom-right"
        dismissible
        open={open}
        onSave={() => setOpen(false)}
      />
    </div>
  )
}
