"use client"

import { LockIcon } from "lucide-react"
import * as React from "react"

import { Checkbox } from "@/components/ui/checkbox"
import { cn } from "@/lib/utils"

/** A role as a column. `locked` roles (e.g. Owner) are shown but cannot be changed. */
export interface PermissionRole {
  id: string
  name: string
  description?: string
  locked?: boolean
}

/** A group of permissions as a section of rows. */
export interface PermissionGroup {
  id: string
  name: string
  permissions: { id: string; name: string; description?: string }[]
}

/** Granted permissions per role: `{ admin: ["apps.read", …] }`. */
export type PermissionGrants = Record<string, string[]>

/**
 * Roles against permissions as a checkbox grid, grouped by area (applications, databases,
 * billing). A group's header row toggles the whole group for a role (indeterminate when some
 * are granted); locked roles are read-only. Inside a form each granted cell is posted as
 * `name=role:permission`; `onChange` gets all grants on each change.
 */
export function PermissionMatrix({
  roles,
  groups,
  defaultValue = {},
  onChange,
  name = "grants",
  label = "Permissions",
  className,
}: {
  /** The roles, columns of the matrix. */
  roles: PermissionRole[]
  /** The permissions in groups, rows of the matrix. */
  groups: PermissionGroup[]
  /** The value of an uncontrolled field. */
  defaultValue?: PermissionGrants
  /** Called with the whole grant map after each change. */
  onChange?: (grants: PermissionGrants) => void
  /** Posts the value under this name inside a form. */
  name?: string
  /** The table's caption, for screen readers. */
  label?: string
  /** Classes of the outer element. */
  className?: string
}) {
  const [grants, setGrants] = React.useState(() =>
    Object.fromEntries(
      roles.map((role) => [role.id, new Set(defaultValue[role.id] ?? [])])
    )
  )

  function set(role: string, permissions: string[], on: boolean) {
    const next = { ...grants, [role]: new Set(grants[role]) }
    for (const p of permissions) {
      if (on) next[role].add(p)
      else next[role].delete(p)
    }
    setGrants(next)
    onChange?.(
      Object.fromEntries(Object.entries(next).map(([r, s]) => [r, [...s]]))
    )
  }

  return (
    <div
      data-slot="permission-matrix"
      className={cn(
        "@container relative overflow-x-auto rounded-xl border bg-card",
        className
      )}
    >
      <table className="w-full min-w-max border-collapse text-sm">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr className="border-b bg-muted/40">
            {/* The permission column stays in view while the roles scroll sideways. */}
            <th
              scope="col"
              className="sticky left-0 z-1 bg-[color-mix(in_oklab,var(--muted)_40%,var(--card))] px-4 py-2.5 text-left font-medium"
            >
              <span className="sr-only">{label}</span>
            </th>
            {roles.map((role) => (
              <th
                key={role.id}
                scope="col"
                title={role.description}
                className="w-px px-3 py-2.5 text-center font-medium whitespace-nowrap"
              >
                <span className="inline-flex items-center gap-1">
                  {role.locked && (
                    <LockIcon
                      aria-hidden
                      className="size-3 text-muted-foreground"
                    />
                  )}
                  {role.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((group) => {
          const ids = group.permissions.map((p) => p.id)
          return (
            <tbody key={group.id} className="border-b last:border-b-0">
              <tr className="bg-muted/20">
                <th
                  scope="rowgroup"
                  className="sticky left-0 z-1 bg-[color-mix(in_oklab,var(--muted)_20%,var(--card))] px-4 py-2 text-left font-semibold"
                >
                  {group.name}
                </th>
                {roles.map((role) => {
                  const count = ids.filter((id) =>
                    grants[role.id]?.has(id)
                  ).length
                  return (
                    <td key={role.id} className="px-3 py-2 text-center">
                      <Checkbox
                        aria-label={`${group.name}: ${role.name}`}
                        checked={count === ids.length && count > 0}
                        indeterminate={count > 0 && count < ids.length}
                        disabled={role.locked}
                        onCheckedChange={(checked) =>
                          set(role.id, ids, checked === true)
                        }
                      />
                    </td>
                  )
                })}
              </tr>
              {group.permissions.map((permission) => (
                <tr key={permission.id} className="hover:bg-muted/30">
                  <th
                    scope="row"
                    className="sticky left-0 z-1 bg-card px-4 py-2 pl-8 text-left font-normal in-[tr:hover]:bg-[color-mix(in_oklab,var(--muted)_30%,var(--card))]"
                  >
                    <span className="block max-w-[max(10rem,55cqw)] @3xl:max-w-none">
                      {permission.name}
                    </span>
                    {permission.description && (
                      <span className="block max-w-[max(10rem,55cqw)] text-xs text-muted-foreground @3xl:max-w-none">
                        {permission.description}
                      </span>
                    )}
                  </th>
                  {roles.map((role) => {
                    const on = grants[role.id]?.has(permission.id) ?? false
                    return (
                      <td key={role.id} className="px-3 py-2 text-center">
                        <Checkbox
                          aria-label={`${permission.name}: ${role.name}`}
                          checked={on}
                          disabled={role.locked}
                          onCheckedChange={(checked) =>
                            set(role.id, [permission.id], checked === true)
                          }
                        />
                        {on && (
                          <input
                            type="hidden"
                            name={name}
                            value={`${role.id}:${permission.id}`}
                          />
                        )}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          )
        })}
      </table>
    </div>
  )
}
