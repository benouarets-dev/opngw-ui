"use client"

import { UserMenu } from "@/components/opngw/user-menu"
import {
  Sidebar,
  SidebarFooter,
  SidebarProvider,
} from "@/components/ui/sidebar"

/**
 * The least it needs: an address without a name, German labels and only sign out; without
 * links, languages or actions those entries are left out.
 */
export default function UserMenuMinimal() {
  return (
    <SidebarProvider className="min-h-0 items-end p-6">
      <Sidebar collapsible="none" className="h-auto rounded-xl border">
        <SidebarFooter>
          <UserMenu
            user={{ email: "konto@larkspur.example" }}
            onSignOut={() => {}}
            labels={{
              theme: "Darstellung",
              system: "System",
              light: "Hell",
              dark: "Dunkel",
              language: "Sprache",
              signOut: "Abmelden",
            }}
          />
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}
