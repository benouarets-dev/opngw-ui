"use client"

import { ChartAreaIcon, MapIcon, SparklesIcon } from "lucide-react"
import * as React from "react"

import { WhatsNewDialog } from "@/components/opngw/announcement"
import { Button } from "@/components/ui/button"

const media = (Icon: typeof MapIcon) => (
  <Icon className="size-12 text-muted-foreground" aria-hidden />
)

const ITEMS = [
  {
    id: "w3",
    title: "Dashboards pro",
    description:
      "Pivot tables, a chart builder and cross-filtering across widgets.",
    date: "2026-12-02",
    tag: "Feature",
    media: media(ChartAreaIcon),
    href: "#",
  },
  {
    id: "w2",
    title: "Product tours",
    description: "Guide new members through the console with coach marks.",
    date: "2026-11-21",
    tag: "Feature",
    media: media(MapIcon),
  },
  {
    id: "w1",
    title: "Faster cold starts",
    description: "Isolates start in under 5 ms at p95.",
    date: "2026-11-12",
    tag: "Improvement",
    media: media(SparklesIcon),
  },
]

/** The what's-new dialog as a carousel and as a list. */
export default function AnnouncementWhatsNew() {
  const [open, setOpen] = React.useState<"carousel" | "list" | null>(null)
  return (
    <div className="flex gap-2">
      <Button onClick={() => setOpen("carousel")}>
        What&apos;s new (carousel)
      </Button>
      <Button variant="outline" onClick={() => setOpen("list")}>
        What&apos;s new (list)
      </Button>
      <WhatsNewDialog
        items={ITEMS}
        open={open !== null}
        onOpenChange={(o) => !o && setOpen(null)}
        variant={open ?? "carousel"}
        allHref="#changelog"
      />
    </div>
  )
}
