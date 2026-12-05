"use client"

import { CircleHelpIcon } from "lucide-react"
import * as React from "react"

import { HelpPanel } from "@/components/opngw/help-panel"
import { Button } from "@/components/ui/button"

import { helpArticles } from "../page-kit"

/** The help drawer: search, suggested articles, contacts and a message form. */
export default function HelpPanelDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <CircleHelpIcon data-icon="inline-start" />
        Help
      </Button>
      <HelpPanel
        open={open}
        onOpenChange={setOpen}
        articles={helpArticles}
        suggested={["h1", "h2", "h4"]}
        contacts={[
          {
            id: "chat",
            label: "Chat with us",
            description: "Mon–Fri, 9–17 CET",
            icon: "chat",
            href: "#",
          },
          {
            id: "status",
            label: "System status",
            description: "All systems operational",
            icon: "status",
            href: "#",
          },
        ]}
        onSend={() => {}}
      />
    </>
  )
}
