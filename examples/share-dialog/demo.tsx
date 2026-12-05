"use client"

import type { FormState } from "@/components/opngw/action-form"
import { ShareDialog } from "@/components/opngw/share-dialog"
import { done } from "@/examples/use-cases"

async function create(): Promise<FormState> {
  await new Promise((r) => setTimeout(r, 400))
  return { ok: true, secret: "https://docs.example.com/s/k7Qe2v…example" }
}

export default function ShareDialogDemo() {
  return (
    <ShareDialog
      create={create}
      revoke={done}
      expiries={[
        { value: "3600", label: "1 hour" },
        { value: "86400", label: "1 day" },
        { value: "604800", label: "7 days" },
      ]}
      links={[
        {
          id: "s1",
          expires: "Expires in 6 days",
          created: "Created today by Ada Brandt",
        },
      ]}
    />
  )
}
