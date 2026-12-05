"use client"

import { ExternalLinkIcon } from "lucide-react"

import { ShareMenu } from "@/components/opngw/share-menu"

/** An icon trigger with an extra item, and the inline button row. */
export default function ShareMenuVariants() {
  const url = "https://opngw.com/changelog/0-2-0"
  return (
    <div className="flex w-full flex-col items-start gap-4">
      <ShareMenu
        variant="icon"
        url={url}
        title="opngw 0.2.0"
        items={[
          {
            id: "linkedin",
            label: "Share on LinkedIn",
            icon: ExternalLinkIcon,
            href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
          },
        ]}
      />
      <ShareMenu
        variant="inline"
        url={url}
        title="opngw 0.2.0"
        embed="<a href='#'>opngw</a>"
      />
    </div>
  )
}
