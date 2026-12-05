"use client"

import { AppSidebar } from "@/components/opngw/app-sidebar"
import { OrgSwitcher } from "@/components/opngw/org-switcher"
import { UserMenu } from "@/components/opngw/user-menu"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { BASE, MockLink, NAV, ORGANIZATIONS, USER } from "@/blocks/mock"

/**
 * Collapsed to icons (`defaultOpen={false}`): entries show their tooltip on hover, the trigger
 * or ⌘B (Ctrl+B) opens the sidebar again.
 */
export default function AppSidebarCollapsed() {
  return (
    <SidebarProvider defaultOpen={false}>
      <AppSidebar
        groups={NAV}
        pathname={`${BASE}/applications`}
        linkAs={MockLink}
        header={
          <OrgSwitcher
            organizations={ORGANIZATIONS}
            current="acme-production"
          />
        }
        footer={<UserMenu user={USER} />}
      />
      <SidebarInset>
        <div className="flex h-14 items-center border-b px-3">
          <SidebarTrigger />
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
