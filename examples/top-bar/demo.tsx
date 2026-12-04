"use client"

import { HelpButtons } from "@/components/opngw/help-buttons"
import { SearchCommand } from "@/components/opngw/search-command"
import { ShortcutsDialog } from "@/components/opngw/shortcuts-dialog"
import { TopBar } from "@/components/opngw/top-bar"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"

export default function TopBarDemo() {
  return (
    <SidebarProvider defaultOpen={false} className="min-h-0">
      <SidebarInset>
        <TopBar
          title="Live"
          live
          create={[
            { label: "Application", href: "#" },
            { label: "Bucket", href: "#" },
          ]}
        >
          <SearchCommand items={[]} onNavigate={() => {}} />
          <ShortcutsDialog />
          <HelpButtons docsUrl="https://opngw.com/docs" />
        </TopBar>
      </SidebarInset>
    </SidebarProvider>
  )
}
