"use client"

import * as React from "react"

import { BouncerList } from "@/components/opngw/bouncer-list"

import { COMPONENTS, NOW, securityClock } from "../security"

/** Bouncers and machines with health; add a bouncer to see its API key once, or revoke one. */
export default function BouncerListDemo() {
  const [components, setComponents] = React.useState(COMPONENTS)
  return (
    <BouncerList
      className="w-full"
      components={components}
      now={securityClock}
      initialNow={NOW}
      onCreateKey={async (name) => {
        await new Promise((r) => setTimeout(r, 400))
        setComponents((list) => [
          ...list,
          {
            id: `b-${list.length + 1}`,
            kind: "bouncer",
            name,
            type: "nginx",
          },
        ])
        return "ogw_bnc_7Qm4X2pLk9vR3sT8wZ1yB6cN5dH0jF"
      }}
      onRevoke={(id) =>
        setComponents((list) => list.filter((c) => c.id !== id))
      }
    />
  )
}
