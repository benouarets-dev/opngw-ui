"use client"

import { InlineAlert } from "@/components/opngw/inline-alert"

/** Outline, solid, accent and the single-line small size. */
export default function InlineAlertVariants() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <InlineAlert variant="outline" tone="info" title="Outline">
        Only the border carries the tone.
      </InlineAlert>
      <InlineAlert
        variant="solid"
        tone="danger"
        title="Solid"
        onDismiss={() => {}}
      >
        For one urgent message per page.
      </InlineAlert>
      <InlineAlert variant="accent" tone="warning" title="Accent">
        The icon on a tinted tile.
      </InlineAlert>
      <InlineAlert size="sm" tone="success">
        Saved 2 minutes ago.
      </InlineAlert>
      <InlineAlert size="sm" variant="accent" tone="danger" icon={false}>
        Field-level error without an icon.
      </InlineAlert>
    </div>
  )
}
