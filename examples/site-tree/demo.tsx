"use client"

import * as React from "react"

import { SiteTree } from "@/components/opngw/site-tree"
import { CMS_SITE_TREE } from "@/examples/cms"

/**
 * The page tree of a site with status icons and paths. Drag pages to move them (paths follow),
 * add children, duplicate or delete them, or filter by title and path.
 */
export default function SiteTreeDemo() {
  const [log, setLog] = React.useState("")
  const [selected, setSelected] = React.useState<string>()
  return (
    <div className="flex w-full max-w-3xl flex-col gap-2">
      <SiteTree
        defaultPages={CMS_SITE_TREE}
        selected={selected}
        onAction={(action, page) => {
          if (action === "open") setSelected(page.id)
          setLog(`${action}: ${page.title}`)
        }}
      />
      <p role="status" className="text-sm text-muted-foreground">
        {log}
      </p>
    </div>
  )
}
