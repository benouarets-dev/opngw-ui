"use client"

import * as React from "react"

import { HelpButtons } from "@/components/opngw/help-buttons"

/**
 * With German labels and the agent button: on the left the agent can be asked, on the right it
 * is off for this tenant and its tooltip says why.
 */
export default function HelpButtonsAgent() {
  const [asked, setAsked] = React.useState(0)
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1.5">
          <HelpButtons
            docsUrl="https://opngw.com/docs"
            docsLabel="Dokumentation"
            agent
            agentLabel="Assistent fragen"
            onAgent={() => setAsked((n) => n + 1)}
          />
        </div>
        <div className="flex items-center gap-1.5">
          <HelpButtons
            docsUrl="https://opngw.com/docs"
            docsLabel="Dokumentation"
            agentLabel="Assistent fragen"
            agentHint="Der Assistent ist für diesen Mandanten ausgeschaltet."
          />
        </div>
      </div>
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {asked ? `Assistent ${asked}× geöffnet` : ""}
      </p>
    </div>
  )
}
