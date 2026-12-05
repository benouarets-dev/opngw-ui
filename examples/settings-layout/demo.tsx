"use client"

import {
  CreditCardIcon,
  GitBranchIcon,
  GlobeIcon,
  KeyRoundIcon,
  SettingsIcon,
  ShieldIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react"
import * as React from "react"

import {
  SettingsLayout,
  SettingsSection,
} from "@/components/opngw/settings-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

import { settingsSections } from "../page-kit"

const ICONS = {
  general: SettingsIcon,
  domains: GlobeIcon,
  environment: KeyRoundIcon,
  git: GitBranchIcon,
  members: UsersIcon,
  billing: CreditCardIcon,
  security: ShieldIcon,
  danger: TriangleAlertIcon,
}

/** Grouped section navigation with icons; a select on phones. */
export default function SettingsLayoutDemo() {
  const [active, setActive] = React.useState("general")
  const current = settingsSections.find((s) => s.id === active)!
  return (
    <SettingsLayout
      className="w-full"
      title="Settings"
      description="Project api in acme-production."
      active={active}
      onSelect={setActive}
      items={settingsSections.map((s) => ({
        ...s,
        icon: ICONS[s.id as keyof typeof ICONS],
        destructive: s.id === "danger",
        badge: s.id === "domains" ? 2 : undefined,
      }))}
    >
      <SettingsSection
        title={current.label}
        description={`The ${current.label.toLowerCase()} settings of the project.`}
        footer="Changes apply to the next deployment."
        action={<Button size="sm">Save</Button>}
      >
        <label className="grid max-w-sm gap-1.5 text-sm">
          Project name
          <Input defaultValue="api" />
        </label>
      </SettingsSection>
      <SettingsSection
        tone="danger"
        title="Delete project"
        description="Removes the project, its deployments and domains."
        action={
          <Button size="sm" variant="destructive">
            Delete
          </Button>
        }
      />
    </SettingsLayout>
  )
}
