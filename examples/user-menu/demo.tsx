"use client"

import { BookOpenIcon, LogOutIcon, UserCogIcon } from "lucide-react"

import { UserMenu } from "@/components/opngw/user-menu"
import {
  Sidebar,
  SidebarFooter,
  SidebarProvider,
} from "@/components/ui/sidebar"

/** At the bottom of a sidebar; open it for the theme and language submenus. */
export default function UserMenuDemo() {
  return (
    <SidebarProvider className="min-h-0 items-end p-6">
      <Sidebar collapsible="none" className="h-auto rounded-xl border">
        <SidebarFooter>
          <UserMenu
            user={{ name: "Ada Lorenz", email: "ada@acme.example" }}
            links={[
              { label: "Account", href: "#", icon: UserCogIcon },
              {
                label: "Docs",
                href: "https://opngw.com/docs",
                icon: BookOpenIcon,
                external: true,
              },
            ]}
            languages={[
              { value: "en", label: "English", flag: "🇬🇧" },
              { value: "de", label: "Deutsch", flag: "🇩🇪" },
            ]}
            locale="en-US"
            onLocaleChange={() => {}}
            actions={[
              {
                label: "Sign out everywhere",
                icon: LogOutIcon,
                onSelect: () => {},
              },
            ]}
            onSignOut={() => {}}
          />
        </SidebarFooter>
      </Sidebar>
    </SidebarProvider>
  )
}
