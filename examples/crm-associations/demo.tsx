"use client"

import * as React from "react"

import type { CrmObjectType } from "@/components/opngw/crm"
import { CrmAssociations } from "@/components/opngw/crm-associations"
import {
  associationSections,
  COMPANIES,
  CONTACTS,
  DEALS,
  fullNameOf,
} from "@/examples/crm"

/** A deal's associations in the side column: the company, the buying committee with roles, and tickets; add, remove, set roles and the primary contact. */
export default function CrmAssociationsDemo() {
  const [sections, setSections] = React.useState(() =>
    associationSections("deal")
  )
  const patch = (
    type: CrmObjectType,
    fn: (s: (typeof sections)[number]) => (typeof sections)[number]
  ) => setSections((list) => list.map((s) => (s.type === type ? fn(s) : s)))
  return (
    <CrmAssociations
      className="w-full max-w-sm"
      sections={sections}
      onRemove={(type, id) =>
        patch(type, (s) => ({
          ...s,
          items: s.items.filter((i) => i.id !== id),
        }))
      }
      onRoleChange={(type, id, role) =>
        patch(type, (s) => ({
          ...s,
          items: s.items.map((i) =>
            i.id === id ? { ...i, role: role ?? undefined } : i
          ),
        }))
      }
      onPrimaryChange={(type, id) =>
        patch(type, (s) => ({
          ...s,
          items: s.items.map((i) => ({ ...i, primary: i.id === id })),
        }))
      }
      onAdd={(type, id) =>
        patch(type, (s) => {
          const name =
            type === "company"
              ? COMPANIES.find((c) => c.id === id)?.name
              : type === "person"
                ? fullNameOf(CONTACTS.find((c) => c.id === id))
                : DEALS.find((d) => d.id === id)?.name
          return { ...s, items: [...s.items, { id, name: name ?? id }] }
        })
      }
    />
  )
}
