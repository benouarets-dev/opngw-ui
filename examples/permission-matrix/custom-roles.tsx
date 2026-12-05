"use client"

import * as React from "react"

import { PermissionMatrix } from "@/components/opngw/permission-matrix"

/**
 * A small matrix for a documentation space: roles with descriptions, a locked owner and a live
 * count of what `onChange` reports.
 */
export default function PermissionMatrixCustomRoles() {
  const [count, setCount] = React.useState(7)
  return (
    <div className="flex w-full flex-col gap-2">
      <PermissionMatrix
        label="Permissions of the handbook space"
        roles={[
          { id: "owner", name: "Owner", locked: true },
          { id: "editor", name: "Editor", description: "Writes and publishes" },
          {
            id: "reader",
            name: "Reader",
            description: "Reads published pages",
          },
        ]}
        groups={[
          {
            id: "pages",
            name: "Pages",
            permissions: [
              { id: "pages.read", name: "Read pages" },
              { id: "pages.write", name: "Edit drafts" },
              {
                id: "pages.publish",
                name: "Publish",
                description: "Make a draft visible to readers",
              },
            ],
          },
          {
            id: "space",
            name: "Space",
            permissions: [
              { id: "space.members", name: "Invite members" },
              { id: "space.delete", name: "Delete the space" },
            ],
          },
        ]}
        defaultValue={{
          owner: [
            "pages.read",
            "pages.write",
            "pages.publish",
            "space.members",
            "space.delete",
          ],
          editor: ["pages.read", "pages.write"],
          reader: [],
        }}
        onChange={(grants) =>
          setCount(Object.values(grants).reduce((n, g) => n + g.length, 0))
        }
        className="w-full"
      />
      <p aria-live="polite" className="text-xs text-muted-foreground">
        {count} permissions granted
      </p>
    </div>
  )
}
