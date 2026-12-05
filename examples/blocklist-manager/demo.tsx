"use client"

import * as React from "react"

import { BlocklistManager } from "@/components/opngw/blocklist-manager"

import {
  ALLOWLISTS,
  BLOCKLISTS,
  CUSTOM_LISTS,
  NOW,
  securityClock,
} from "../security"

/** Subscriptions, custom lists with CSV import, and allowlists with expiring entries. */
export default function BlocklistManagerDemo() {
  const [subs, setSubs] = React.useState(BLOCKLISTS)
  const [lists, setLists] = React.useState(CUSTOM_LISTS)
  const [allow, setAllow] = React.useState(ALLOWLISTS)
  return (
    <BlocklistManager
      className="w-full"
      subscriptions={subs}
      customLists={lists}
      allowlists={allow}
      now={securityClock}
      initialNow={NOW}
      onToggleSubscription={(id, enabled) =>
        setSubs((s) => s.map((b) => (b.id === id ? { ...b, enabled } : b)))
      }
      onAddEntries={(id, entries) =>
        setLists((l) =>
          l.map((x) =>
            x.id === id ? { ...x, entries: [...entries, ...x.entries] } : x
          )
        )
      }
      onRemoveEntry={(id, value) =>
        setLists((l) =>
          l.map((x) =>
            x.id === id
              ? { ...x, entries: x.entries.filter((e) => e.value !== value) }
              : x
          )
        )
      }
      onAddAllow={(id, entry) =>
        setAllow((l) =>
          l.map((x) =>
            x.id === id ? { ...x, entries: [entry, ...x.entries] } : x
          )
        )
      }
      onRemoveAllow={(id, value) =>
        setAllow((l) =>
          l.map((x) =>
            x.id === id
              ? { ...x, entries: x.entries.filter((e) => e.value !== value) }
              : x
          )
        )
      }
    />
  )
}
