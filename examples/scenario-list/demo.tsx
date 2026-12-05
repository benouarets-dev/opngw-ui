"use client"

import * as React from "react"

import type { HubItem } from "@/components/opngw/scenario-list"
import { ScenarioList } from "@/components/opngw/scenario-list"

import { HUB_ITEMS } from "../security"

const update = (i: HubItem) =>
  i.latestVersion
    ? { ...i, version: i.latestVersion, latestVersion: undefined }
    : i

/** Installed scenarios, parsers, collections and postoverflows with updates and switches. */
export default function ScenarioListDemo() {
  const [items, setItems] = React.useState(HUB_ITEMS)
  return (
    <ScenarioList
      className="w-full"
      items={items}
      onToggle={(name, enabled) =>
        setItems((list) =>
          list.map((i) => (i.name === name ? { ...i, enabled } : i))
        )
      }
      onUpdate={(name) =>
        setItems((list) => list.map((i) => (i.name === name ? update(i) : i)))
      }
      onUpdateAll={(names) =>
        setItems((list) =>
          list.map((i) => (names.includes(i.name) ? update(i) : i))
        )
      }
    />
  )
}
