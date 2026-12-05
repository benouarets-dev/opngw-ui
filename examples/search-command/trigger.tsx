"use client"

import { SearchCommand } from "@/components/opngw/search-command"

const items = [
  { title: "Overview", href: "/t/acme/", section: "Production" },
  {
    title: "Applications",
    href: "/t/acme/applications",
    section: "Production",
    keywords: ["apps", "services"],
  },
  { title: "Domains", href: "/t/acme/domains", section: "Production" },
  { title: "Billing", href: "/account/billing", section: "Account" },
]

/** `trigger="button"` for a header, `trigger="icon"` for narrow top bars and touch devices. */
export default function SearchCommandTrigger() {
  return (
    <div className="flex w-full max-w-md items-center gap-2">
      <SearchCommand items={items} onNavigate={() => {}} trigger="button" />
      <SearchCommand
        items={items}
        onNavigate={() => {}}
        trigger="icon"
        shortcut={false}
      />
    </div>
  )
}
