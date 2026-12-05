"use client"

import * as React from "react"

import {
  SectionAvatar,
  type SectionBaseProps,
  SectionHeading,
  SectionLink,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { cn } from "@/lib/utils"

/** The layout of the team section. */
export type SectionTeamVariant = "grid" | "cards" | "list" | "compact" | "split"

/** One team member. */
export interface SectionTeamMember {
  name: string
  role: string
  /** A portrait (4:5 works best for `grid` and `cards`). */
  image?: string
  bio?: string
  links?: { label: string; href: string }[]
}

/** The props of the team section. */
export interface SectionTeamProps extends SectionBaseProps {
  variant?: SectionTeamVariant
  eyebrow?: string
  title?: string
  description?: string
  members: SectionTeamMember[]
}

function Portrait({
  member,
  className,
}: {
  member: SectionTeamMember
  className?: string
}) {
  return member.image ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={member.image}
      alt=""
      loading="lazy"
      className={cn("aspect-[4/5] w-full rounded-2xl object-cover", className)}
    />
  ) : (
    <SectionAvatar
      name={member.name}
      className={cn("size-24 text-xl", className)}
    />
  )
}

function Links({
  member,
  linkAs,
}: {
  member: SectionTeamMember
  linkAs?: React.ElementType
}) {
  if (!member.links?.length) return null
  return (
    <ul className="flex flex-wrap gap-3 text-sm">
      {member.links.map((link) => (
        <li key={link.href}>
          <SectionLink
            href={link.href}
            linkAs={linkAs}
            aria-label={`${link.label} – ${member.name}`}
            className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
          >
            {link.label}
          </SectionLink>
        </li>
      ))}
    </ul>
  )
}

/**
 * The team: portrait grid, cards with bios, a list with roles, compact avatars, or a split layout
 * with the heading beside the people.
 */
export function SectionTeam({
  id,
  variant = "grid",
  eyebrow,
  title,
  description,
  members,
  linkAs,
  className,
}: SectionTeamProps) {
  const headingId = useSectionId("team", id)
  const split = variant === "split"
  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      className={className}
    >
      <div
        className={cn(
          "flex flex-col gap-12",
          split && "lg:grid lg:grid-cols-[1fr_2fr] lg:gap-16"
        )}
      >
        <SectionHeading
          id={headingId}
          eyebrow={eyebrow}
          title={title}
          description={description}
          align={split ? "start" : "center"}
        />
        {(variant === "grid" || split) && (
          <ul
            className={cn(
              "grid grid-cols-2 gap-x-6 gap-y-10",
              split ? "sm:grid-cols-3" : "sm:grid-cols-3 lg:grid-cols-4"
            )}
          >
            {members.map((member) => (
              <li key={member.name} className="flex flex-col gap-3">
                <Portrait member={member} />
                <div>
                  <h3 className="font-semibold">{member.name}</h3>
                  <p className="text-sm text-muted-foreground">{member.role}</p>
                </div>
                <Links member={member} linkAs={linkAs} />
              </li>
            ))}
          </ul>
        )}
        {variant === "cards" && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <li
                key={member.name}
                className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-xs"
              >
                <div className="flex items-center gap-4">
                  <SectionAvatar
                    name={member.name}
                    src={member.image}
                    className="size-14"
                  />
                  <div>
                    <h3 className="font-semibold">{member.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      {member.role}
                    </p>
                  </div>
                </div>
                {member.bio && (
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                )}
                <Links member={member} linkAs={linkAs} />
              </li>
            ))}
          </ul>
        )}
        {variant === "list" && (
          <ul className="mx-auto flex w-full max-w-3xl flex-col divide-y">
            {members.map((member) => (
              <li key={member.name} className="flex gap-5 py-6">
                <SectionAvatar
                  name={member.name}
                  src={member.image}
                  className="size-16"
                />
                <div className="flex flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{member.name}</h3>
                    <p className="text-sm text-[var(--chart-1)]">
                      {member.role}
                    </p>
                  </div>
                  {member.bio && (
                    <p className="text-sm text-muted-foreground">
                      {member.bio}
                    </p>
                  )}
                  <Links member={member} linkAs={linkAs} />
                </div>
              </li>
            ))}
          </ul>
        )}
        {variant === "compact" && (
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-8">
            {members.map((member) => (
              <li
                key={member.name}
                className="flex w-32 flex-col items-center gap-2 text-center"
              >
                <SectionAvatar
                  name={member.name}
                  src={member.image}
                  className="size-20"
                />
                <h3 className="text-sm font-semibold">{member.name}</h3>
                <p className="text-xs text-muted-foreground">{member.role}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SectionShell>
  )
}
