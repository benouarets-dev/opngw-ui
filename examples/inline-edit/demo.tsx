"use client"

import * as React from "react"

import { InlineEdit } from "@/components/opngw/inline-edit"

/** A heading and a description edited in place; the name is validated. */
export default function InlineEditDemo() {
  const [name, setName] = React.useState("api-gateway")
  const [desc, setDesc] = React.useState(
    "Routes public traffic to the services."
  )
  return (
    <div className="flex w-full max-w-lg flex-col gap-2">
      <h2 className="text-2xl font-semibold">
        <InlineEdit
          label="Name"
          variant="ghost"
          value={name}
          onSave={setName}
          validate={(v) =>
            /^[a-z0-9-]{3,}$/.test(v)
              ? null
              : "Use 3+ lowercase letters, digits or dashes."
          }
        />
      </h2>
      <div className="text-sm text-muted-foreground">
        <InlineEdit
          label="Description"
          type="textarea"
          value={desc}
          onSave={setDesc}
        />
      </div>
    </div>
  )
}
