"use client"

import * as React from "react"

import { TreeView } from "@/components/opngw/tree-view"
import { fileTree } from "@/examples/gaps"

/** Arrow keys move and open folders; Enter selects. */
export default function TreeViewDemo() {
  const [selected, setSelected] = React.useState("src/app/page.tsx")
  return (
    <TreeView
      nodes={fileTree}
      label="Source files"
      defaultOpen={["src", "src/app"]}
      selected={selected}
      onSelect={(node) => !node.children && setSelected(node.id)}
      className="w-full max-w-xs"
    />
  )
}
