import {
  BellIcon,
  KeyRoundIcon,
  SettingsIcon,
  ShieldCheckIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react"
import Link from "@/examples/client-link"

import { ActionForm } from "@/components/opngw/action-form"
import { SettingsLayout } from "@/components/opngw/settings-layout"
import { Input } from "@/components/ui/input"
import { done } from "@/examples/server-actions"

/**
 * Server-first: a Server Component page (`/settings/[section]`) passes the active section from
 * the route, every entry is a `Link` with `aria-current` on the active one, icons are elements,
 * and the section saves through a Server Action in an `ActionForm`. No callbacks, no client state.
 */
export default function SettingsLayoutServer() {
  const section = "general"
  return (
    <SettingsLayout
      className="w-full"
      title="Settings"
      active={section}
      linkAs={Link}
      navWidth="12rem"
      items={[
        {
          id: "general",
          label: "General",
          group: "Project",
          href: "#general",
          icon: <SettingsIcon />,
        },
        {
          id: "members",
          label: "Members",
          group: "Project",
          href: "#members",
          icon: <UsersIcon />,
          badge: 6,
        },
        {
          id: "api-keys",
          label: "API keys",
          group: "Project",
          href: "#api-keys",
          icon: <KeyRoundIcon />,
        },
        {
          id: "notifications",
          label: "Notifications",
          group: "Account",
          href: "#notifications",
          icon: <BellIcon />,
        },
        {
          id: "security",
          label: "Security",
          group: "Account",
          href: "#security",
          icon: <ShieldCheckIcon />,
        },
        {
          id: "danger",
          label: "Danger zone",
          group: "Account",
          href: "#danger",
          icon: <TriangleAlertIcon />,
          destructive: true,
        },
      ]}
    >
      <ActionForm
        action={done}
        title="Project name"
        description="Shown in the console and in URLs."
        hint="Lowercase letters, digits and dashes."
        submit="Save"
      >
        <Input
          name="name"
          defaultValue="northwind-shop"
          aria-label="Project name"
        />
      </ActionForm>
    </SettingsLayout>
  )
}
