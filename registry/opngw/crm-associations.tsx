"use client"

import {
  ChevronRightIcon,
  MoreHorizontalIcon,
  PlusIcon,
  StarIcon,
  UnlinkIcon,
} from "lucide-react"
import * as React from "react"

import { type CrmObjectType, fill, mergeLabels } from "@/components/opngw/crm"
import { RecordAvatar } from "@/components/opngw/crm-badges"
import { SelectBox } from "@/components/opngw/select-box"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { cn } from "@/lib/utils"

/** A role of a person on a deal or at a company (buying committee). */
export interface AssociationRole {
  value: string
  label: string
  /** A status token class for the pill. */
  tone?: string
}

export const ASSOCIATION_ROLES: AssociationRole[] = [
  {
    value: "decision-maker",
    label: "Decision maker",
    tone: "bg-primary/10 text-primary",
  },
  { value: "champion", label: "Champion", tone: "bg-success/10 text-success" },
  {
    value: "economic-buyer",
    label: "Economic buyer",
    tone: "bg-info/10 text-info",
  },
  {
    value: "technical-buyer",
    label: "Technical buyer",
    tone: "bg-info/10 text-info",
  },
  {
    value: "influencer",
    label: "Influencer",
    tone: "bg-muted text-foreground",
  },
  {
    value: "end-user",
    label: "End user",
    tone: "bg-muted text-muted-foreground",
  },
  {
    value: "blocker",
    label: "Blocker",
    tone: "bg-destructive/10 text-destructive",
  },
]

/** A related record. */
export interface AssociationItem {
  id: string
  name: string
  /** Title at company, domain, amount and stage, ticket status… */
  subtitle?: React.ReactNode
  /** Picks the avatar colour. */
  email?: string
  /** A small line or pill at the right (e.g. the deal stage). */
  meta?: React.ReactNode
  role?: string
  /** The primary company of a contact, the primary contact of a deal. */
  primary?: boolean
  href?: string
}

/** A section of related records of one type. */
export interface AssociationSection {
  type: CrmObjectType
  title: string
  items: AssociationItem[]
  /** Records that can be added (a search list). */
  candidates?: { id: string; name: string; hint?: string }[]
  /** Shows the role picker on this section's items. */
  roles?: boolean
}

/** The texts of the associations panel. */
export interface CrmAssociationsLabels {
  add: string
  /** `{type}` section title. */
  addTo: string
  search: string
  empty: string
  remove: string
  /** `{name}`. */
  actions: string
  role: string
  noRole: string
  setRole: string
  primary: string
  makePrimary: string
  showAll: string
  showLess: string
  /** `{count}`. */
  count: string
}

export const CRM_ASSOCIATIONS_LABELS: CrmAssociationsLabels = {
  add: "Add",
  addTo: "Add to {type}",
  search: "Search records…",
  empty: "No associated records.",
  remove: "Remove association",
  actions: "Actions for {name}",
  role: "Role",
  noRole: "No role",
  setRole: "Set role",
  primary: "Primary",
  makePrimary: "Make primary",
  showAll: "Show all {count}",
  showLess: "Show less",
  count: "{count}",
}

/**
 * The related records of a record (HubSpot's right sidebar, Attio's relations): companies,
 * contacts, deals and tickets in sections with counts, each record as a card with its picture,
 * subtitle and meta, a role on the buying committee (decision maker, champion …), a primary
 * marker, and add (search the candidates) and remove.
 *
 * Variants: `variant` "cards" (stacked sections for a side column), "grid" (cards in columns for
 * a tab) or "list" (dense rows); `collapsible` sections; `maxVisible` per section.
 */
export function CrmAssociations({
  sections,
  onAdd,
  onRemove,
  onRoleChange,
  onPrimaryChange,
  roles = ASSOCIATION_ROLES,
  variant = "cards",
  collapsible = true,
  maxVisible = 3,
  linkAs: LinkAs = "a",
  labels: custom,
  className,
}: {
  sections: AssociationSection[]
  onAdd?: (type: CrmObjectType, id: string) => void
  onRemove?: (type: CrmObjectType, id: string) => void
  onRoleChange?: (type: CrmObjectType, id: string, role: string | null) => void
  onPrimaryChange?: (type: CrmObjectType, id: string) => void
  roles?: AssociationRole[]
  variant?: "cards" | "grid" | "list"
  collapsible?: boolean
  /** Records shown per section before "show all". */
  maxVisible?: number
  linkAs?: React.ElementType
  labels?: Partial<CrmAssociationsLabels>
  className?: string
}) {
  const labels = mergeLabels(CRM_ASSOCIATIONS_LABELS, custom)
  return (
    <div
      data-slot="crm-associations"
      data-variant={variant}
      className={cn("flex flex-col gap-3", className)}
    >
      {sections.map((section) => (
        <Section
          key={section.type}
          section={section}
          onAdd={onAdd}
          onRemove={onRemove}
          onRoleChange={onRoleChange}
          onPrimaryChange={onPrimaryChange}
          roles={roles}
          variant={variant}
          collapsible={collapsible}
          maxVisible={maxVisible}
          LinkAs={LinkAs}
          labels={labels}
        />
      ))}
    </div>
  )
}

function Section({
  section,
  onAdd,
  onRemove,
  onRoleChange,
  onPrimaryChange,
  roles,
  variant,
  collapsible,
  maxVisible,
  LinkAs,
  labels,
}: {
  section: AssociationSection
  onAdd?: (type: CrmObjectType, id: string) => void
  onRemove?: (type: CrmObjectType, id: string) => void
  onRoleChange?: (type: CrmObjectType, id: string, role: string | null) => void
  onPrimaryChange?: (type: CrmObjectType, id: string) => void
  roles: AssociationRole[]
  variant: "cards" | "grid" | "list"
  collapsible: boolean
  maxVisible: number
  LinkAs: React.ElementType
  labels: CrmAssociationsLabels
}) {
  const [open, setOpen] = React.useState(true)
  const [all, setAll] = React.useState(false)
  const [adding, setAdding] = React.useState(false)
  const headingId = React.useId()
  const items = all ? section.items : section.items.slice(0, maxVisible)
  const linked = new Set(section.items.map((i) => i.id))
  const candidates = (section.candidates ?? []).filter((c) => !linked.has(c.id))

  const title = (
    <>
      {section.title}
      <span className="rounded-full bg-muted px-1.5 text-xs font-normal text-muted-foreground tabular-nums">
        {fill(labels.count, { count: section.items.length })}
      </span>
    </>
  )

  return (
    <section
      aria-labelledby={headingId}
      className={cn(variant !== "list" && "rounded-lg border bg-card")}
    >
      <header
        className={cn(
          "flex items-center gap-2",
          variant === "list" ? "py-1" : "px-3 py-2"
        )}
      >
        <h3
          id={headingId}
          className="flex flex-1 items-center gap-1.5 text-sm font-semibold"
        >
          {collapsible ? (
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="-ml-1 flex items-center gap-1.5 rounded-md px-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <ChevronRightIcon
                className={cn(
                  "size-4 transition-transform",
                  open && "rotate-90"
                )}
              />
              {title}
            </button>
          ) : (
            title
          )}
        </h3>
        {onAdd && section.candidates && (
          <Popover open={adding} onOpenChange={setAdding}>
            <PopoverTrigger
              render={
                <Button
                  variant="ghost"
                  size="xs"
                  aria-label={fill(labels.addTo, { type: section.title })}
                />
              }
            >
              <PlusIcon />
              {labels.add}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-72">
              <SelectBox
                aria-label={labels.search}
                searchable
                options={candidates.map((c) => ({
                  value: c.id,
                  label: c.name,
                  description: c.hint,
                }))}
                value={null}
                onValueChange={(id) => {
                  if (id) onAdd(section.type, id)
                  setAdding(false)
                }}
                labels={{ placeholder: labels.search }}
              />
            </PopoverContent>
          </Popover>
        )}
      </header>
      {open && (
        <div className={cn(variant !== "list" && "px-3 pb-3")}>
          {section.items.length === 0 ? (
            <p className="py-2 text-sm text-muted-foreground">{labels.empty}</p>
          ) : (
            <ul
              className={cn(
                variant === "grid"
                  ? "grid gap-2 sm:grid-cols-2 xl:grid-cols-3"
                  : "flex flex-col",
                variant === "cards" && "gap-2",
                variant === "list" && "divide-y"
              )}
            >
              {items.map((item) => (
                <AssociationCard
                  key={item.id}
                  type={section.type}
                  item={item}
                  withRoles={!!section.roles}
                  roles={roles}
                  variant={variant}
                  onRemove={onRemove}
                  onRoleChange={onRoleChange}
                  onPrimaryChange={onPrimaryChange}
                  LinkAs={LinkAs}
                  labels={labels}
                />
              ))}
            </ul>
          )}
          {section.items.length > maxVisible && (
            <Button
              variant="link"
              size="xs"
              className="mt-1 px-0"
              aria-expanded={all}
              onClick={() => setAll((a) => !a)}
            >
              {all
                ? labels.showLess
                : fill(labels.showAll, { count: section.items.length })}
            </Button>
          )}
        </div>
      )}
    </section>
  )
}

function AssociationCard({
  type,
  item,
  withRoles,
  roles,
  variant,
  onRemove,
  onRoleChange,
  onPrimaryChange,
  LinkAs,
  labels,
}: {
  type: CrmObjectType
  item: AssociationItem
  withRoles: boolean
  roles: AssociationRole[]
  variant: "cards" | "grid" | "list"
  onRemove?: (type: CrmObjectType, id: string) => void
  onRoleChange?: (type: CrmObjectType, id: string, role: string | null) => void
  onPrimaryChange?: (type: CrmObjectType, id: string) => void
  LinkAs: React.ElementType
  labels: CrmAssociationsLabels
}) {
  const role = roles.find((r) => r.value === item.role)
  const menu = onRemove || (withRoles && onRoleChange) || onPrimaryChange
  return (
    <li
      className={cn(
        "group/assoc flex min-w-0 items-start gap-2.5",
        variant === "list" ? "py-2" : "rounded-md border bg-background p-2.5"
      )}
    >
      <RecordAvatar
        type={type}
        name={item.name}
        email={item.email}
        size={variant === "list" ? "sm" : "default"}
      />
      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-center gap-1.5">
          {item.href ? (
            <LinkAs
              href={item.href}
              className="truncate text-sm font-medium hover:underline"
            >
              {item.name}
            </LinkAs>
          ) : (
            <span className="truncate text-sm font-medium">{item.name}</span>
          )}
          {item.primary && (
            <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full bg-warning/10 px-1.5 text-[0.65rem] font-medium text-warning">
              <StarIcon className="size-2.5 fill-current" />
              {labels.primary}
            </span>
          )}
        </div>
        {item.subtitle && (
          <div className="truncate text-xs text-muted-foreground">
            {item.subtitle}
          </div>
        )}
        {(role || item.meta) && (
          <div className="mt-1 flex flex-wrap items-center gap-1.5">
            {role && (
              <span
                className={cn(
                  "inline-flex h-5 items-center rounded-full px-2 text-xs font-medium",
                  role.tone ?? "bg-muted"
                )}
              >
                {role.label}
              </span>
            )}
            {item.meta}
          </div>
        )}
      </div>
      {menu && (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="icon-xs"
                aria-label={fill(labels.actions, { name: item.name })}
                className="opacity-60 group-hover/assoc:opacity-100 focus-visible:opacity-100"
              />
            }
          >
            <MoreHorizontalIcon />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-48">
            {withRoles && onRoleChange && (
              <DropdownMenuGroup>
                <DropdownMenuLabel>{labels.setRole}</DropdownMenuLabel>
                {roles.map((r) => (
                  <DropdownMenuItem
                    key={r.value}
                    onClick={() => onRoleChange(type, item.id, r.value)}
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "size-2 rounded-full",
                        r.tone ?? "bg-muted"
                      )}
                    />
                    {r.label}
                    {r.value === item.role && (
                      <span className="sr-only">✓</span>
                    )}
                  </DropdownMenuItem>
                ))}
                {item.role && (
                  <DropdownMenuItem
                    onClick={() => onRoleChange(type, item.id, null)}
                  >
                    {labels.noRole}
                  </DropdownMenuItem>
                )}
              </DropdownMenuGroup>
            )}
            {onPrimaryChange && !item.primary && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onPrimaryChange(type, item.id)}
                >
                  <StarIcon />
                  {labels.makePrimary}
                </DropdownMenuItem>
              </>
            )}
            {onRemove && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRemove(type, item.id)}
                >
                  <UnlinkIcon />
                  {labels.remove}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </li>
  )
}
