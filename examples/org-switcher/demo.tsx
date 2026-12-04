"use client"

import { OrgSwitcher } from "@/components/opngw/org-switcher"

/** `plain`: the switcher as a button, e.g. in the header of a create page. */
export default function OrgSwitcherDemo() {
  return (
    <div className="p-6">
      <OrgSwitcher
        plain
        current="acme-production"
        onNavigate={() => {}}
        footer={{
          label: "New tenant",
          hint: "A separate space for applications, data and settings",
          href: "#",
        }}
        organizations={[
          {
            id: "acme",
            name: "Acme",
            tenants: [
              { id: "acme-production", name: "Production", href: "#" },
              { id: "acme-staging", name: "Staging", href: "#" },
            ],
          },
          {
            id: "globex",
            name: "Globex",
            tenants: [{ id: "globex-main", name: "Main", href: "#" }],
          },
        ]}
      />
    </div>
  )
}
