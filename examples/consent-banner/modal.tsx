"use client"

import * as React from "react"

import { ConsentBanner } from "@/components/opngw/consent-banner"
import { Button } from "@/components/ui/button"

/** A blocking modal until a choice is made (opened by the button here). */
export default function ModalBanner() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open consent modal
      </Button>
      <ConsentBanner
        variant="modal"
        open={open}
        onSave={() => setOpen(false)}
        policyHref="#privacy"
      />
    </>
  )
}
