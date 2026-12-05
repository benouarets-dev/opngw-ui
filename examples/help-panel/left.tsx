"use client"

import * as React from "react"

import { HelpPanel } from "@/components/opngw/help-panel"
import { Button } from "@/components/ui/button"

import { helpArticles } from "../page-kit"

/** From the left, docs only (no contacts, no form), all articles when the search is empty. */
export default function HelpPanelLeft() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Open docs panel
      </Button>
      <HelpPanel
        side="left"
        open={open}
        onOpenChange={setOpen}
        articles={helpArticles}
        labels={{ title: "Docs", description: "Guides for this console." }}
      />
    </>
  )
}
