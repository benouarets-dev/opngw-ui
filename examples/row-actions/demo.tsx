"use client"

import { RowActions } from "@/components/opngw/row-actions"
import { Input } from "@/components/ui/input"

import { save } from "../action-form/actions"

/** A link, a rename form in a dialog, a plain action and a confirmed destructive delete. */
export default function RowActionsDemo() {
  return (
    <div className="flex items-center gap-4 rounded-lg border px-4 py-2 text-sm">
      <span className="font-medium">shop</span>
      <RowActions
        label="Actions for shop"
        actions={[
          { kind: "link", label: "Open", href: "#" },
          {
            kind: "form",
            label: "Rename",
            title: "Rename shop",
            action: save,
            submit: "Rename",
            fields: <Input name="name" defaultValue="shop" aria-label="Name" />,
          },
          { label: "Restart", action: save, success: "Restarted" },
          {
            label: "Delete",
            action: save,
            destructive: true,
            confirm: "shop will be deleted. This cannot be undone.",
          },
        ]}
      />
    </div>
  )
}
