"use client"

import * as React from "react"

import { SaveBar } from "@/components/opngw/save-bar"
import { Input } from "@/components/ui/input"

const INITIAL = { name: "api", build: "npm run build", output: "dist" }

/** Edit a field: the floating bar appears with the count; ⌘S saves, Discard resets. */
export default function SaveBarDemo() {
  const [saved, setSaved] = React.useState(INITIAL)
  const [draft, setDraft] = React.useState(INITIAL)
  const [saving, setSaving] = React.useState(false)
  const changed = (Object.keys(draft) as (keyof typeof draft)[]).filter(
    (k) => draft[k] !== saved[k]
  ).length
  return (
    <div className="flex w-full max-w-md flex-col gap-3 pb-20">
      {(Object.keys(draft) as (keyof typeof draft)[]).map((k) => (
        <label key={k} className="flex flex-col gap-1 text-sm capitalize">
          {k}
          <Input
            value={draft[k]}
            onChange={(e) => setDraft({ ...draft, [k]: e.target.value })}
          />
        </label>
      ))}
      <SaveBar
        dirty={changed > 0}
        count={changed}
        saving={saving}
        onDiscard={() => setDraft(saved)}
        onSave={() => {
          setSaving(true)
          setTimeout(() => {
            setSaved(draft)
            setSaving(false)
          }, 700)
        }}
      />
    </div>
  )
}
