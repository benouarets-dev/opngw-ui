"use client"

import { TopBar } from "@/components/opngw/top-bar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

/** Account pages: an area menu on the left to switch between its pages. */
export default function TopBarArea() {
  return (
    <SidebarProvider defaultOpen={false} className="min-h-0">
      <SidebarInset>
        <TopBar
          title="Security"
          area={{
            label: "Account",
            current: "/settings/security",
            links: [
              { label: "General", href: "/settings" },
              { label: "Security", href: "/settings/security" },
              { label: "Sessions", href: "/settings/sessions" },
            ],
          }}
        />
      </SidebarInset>
    </SidebarProvider>
  )
}
