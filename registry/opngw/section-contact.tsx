"use client"

import { ExternalLinkIcon } from "lucide-react"
import * as React from "react"

import {
  IconTile,
  type SectionBaseProps,
  SectionHeading,
  type SectionImage,
  SectionLink,
  SectionShell,
  useSectionId,
} from "@/components/opngw/section-shared"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

/** The layout of the contact section. */
export type SectionContactVariant = "split" | "map" | "centered" | "cards"

/** A way to reach you: an email, a phone number, an address. */
export interface SectionContactChannel {
  /** A name of `SECTION_ICONS` (`mail`, `phone`, `map-pin`, …). */
  icon?: string
  title: string
  value: string
  href?: string
  description?: string
}

/** The values of the contact form. */
export interface SectionContactValues {
  name: string
  email: string
  company: string
  message: string
}

/** The UI texts of the contact section. */
export interface SectionContactLabels {
  name: string
  email: string
  company: string
  message: string
  consent: string
  submit: string
  sent: string
  openMap: string
}

export const SECTION_CONTACT_LABELS: SectionContactLabels = {
  name: "Name",
  email: "Email",
  company: "Company",
  message: "Message",
  consent: "I agree that my details are used to answer my request.",
  submit: "Send message",
  sent: "Thanks — we will get back to you within one business day.",
  openMap: "Open in maps",
}

/** The props of the contact section. */
export interface SectionContactProps extends SectionBaseProps {
  variant?: SectionContactVariant
  eyebrow?: string
  title?: string
  description?: string
  channels?: SectionContactChannel[]
  /** A static map picture and the link that opens the place in a map service (`map`). */
  map?: { image: SectionImage; href: string }
  /** Ask for consent before sending. */
  consent?: boolean
  /** Called with the form values. */
  onSubmit?: (values: SectionContactValues) => void
  labels?: Partial<SectionContactLabels>
}

/**
 * Contact: a form beside the ways to reach you, a form with a map link, a centred form, or cards per
 * channel. The form reports its values through `onSubmit`.
 */
export function SectionContact({
  id,
  variant = "split",
  eyebrow,
  title,
  description,
  channels = [],
  map,
  consent = true,
  onSubmit,
  linkAs,
  labels: custom,
  className,
}: SectionContactProps) {
  const labels = { ...SECTION_CONTACT_LABELS, ...custom }
  const headingId = useSectionId("contact", id)
  const [sent, setSent] = React.useState(false)
  const field = (name: keyof SectionContactValues) => `${headingId}-${name}`

  const form = sent ? (
    <p role="status" className="rounded-2xl border bg-card p-6 font-medium">
      {labels.sent}
    </p>
  ) : (
    <form
      className="grid gap-4 rounded-2xl border bg-card p-6 shadow-xs sm:grid-cols-2 sm:p-8"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        const get = (key: string) => String(data.get(key) ?? "")
        onSubmit?.({
          name: get("name"),
          email: get("email"),
          company: get("company"),
          message: get("message"),
        })
        setSent(true)
      }}
    >
      <div className="flex flex-col gap-1.5">
        <label htmlFor={field("name")} className="text-sm font-medium">
          {labels.name}
        </label>
        <Input id={field("name")} name="name" required autoComplete="name" />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={field("email")} className="text-sm font-medium">
          {labels.email}
        </label>
        <Input
          id={field("email")}
          name="email"
          type="email"
          required
          autoComplete="email"
        />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor={field("company")} className="text-sm font-medium">
          {labels.company}
        </label>
        <Input
          id={field("company")}
          name="company"
          autoComplete="organization"
        />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2">
        <label htmlFor={field("message")} className="text-sm font-medium">
          {labels.message}
        </label>
        <Textarea id={field("message")} name="message" rows={5} required />
      </div>
      {consent && (
        <label className="flex items-start gap-2 text-sm text-muted-foreground sm:col-span-2">
          <input
            type="checkbox"
            name="consent"
            required
            className="mt-0.5 size-4 accent-[var(--primary)]"
          />
          {labels.consent}
        </label>
      )}
      <Button
        type="submit"
        size="lg"
        className="sm:col-span-2 sm:justify-self-start"
      >
        {labels.submit}
      </Button>
    </form>
  )

  const channelList = (
    <ul className="flex flex-col gap-6">
      {channels.map((channel, index) => (
        <li key={channel.title} className="flex gap-4">
          <IconTile name={channel.icon} color={(index % 5) + 1} />
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold">{channel.title}</h3>
            {channel.description && (
              <p className="text-sm text-muted-foreground">
                {channel.description}
              </p>
            )}
            {channel.href ? (
              <SectionLink
                href={channel.href}
                linkAs={linkAs}
                className="text-sm font-medium whitespace-pre-line underline-offset-4 hover:underline"
              >
                {channel.value}
              </SectionLink>
            ) : (
              <p className="text-sm font-medium whitespace-pre-line">
                {channel.value}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  )

  return (
    <SectionShell
      id={id}
      labelledBy={title ? headingId : undefined}
      width={variant === "centered" ? "narrow" : "default"}
      className={className}
    >
      {variant === "split" || variant === "map" ? (
        <div className="grid gap-12 lg:grid-cols-[2fr_3fr]">
          <div className="flex flex-col gap-10">
            <SectionHeading
              id={headingId}
              eyebrow={eyebrow}
              title={title}
              description={description}
              align="start"
            />
            {channelList}
            {variant === "map" && map && (
              <SectionLink
                href={map.href}
                linkAs={linkAs}
                target="_blank"
                rel="noreferrer"
                className="group relative block overflow-hidden rounded-2xl border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={map.image.src}
                  alt={map.image.alt}
                  loading="lazy"
                  className="aspect-[3/2] w-full object-cover transition group-hover:scale-[1.02]"
                />
                <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-3 py-1 text-xs font-medium shadow">
                  {labels.openMap}
                  <ExternalLinkIcon aria-hidden className="size-3" />
                </span>
              </SectionLink>
            )}
          </div>
          {form}
        </div>
      ) : (
        <div className="flex flex-col gap-12">
          <SectionHeading
            id={headingId}
            eyebrow={eyebrow}
            title={title}
            description={description}
          />
          {variant === "cards" && (
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {channels.map((channel, index) => (
                <li
                  key={channel.title}
                  className="flex flex-col gap-3 rounded-2xl border bg-card p-6 shadow-xs"
                >
                  <IconTile name={channel.icon} color={(index % 5) + 1} />
                  <h3 className="font-semibold">{channel.title}</h3>
                  {channel.description && (
                    <p className="text-sm text-muted-foreground">
                      {channel.description}
                    </p>
                  )}
                  {channel.href ? (
                    <SectionLink
                      href={channel.href}
                      linkAs={linkAs}
                      className={cn(
                        "mt-auto text-sm font-medium whitespace-pre-line text-[var(--chart-1)] underline-offset-4 hover:underline"
                      )}
                    >
                      {channel.value}
                    </SectionLink>
                  ) : (
                    <p className="mt-auto text-sm font-medium whitespace-pre-line">
                      {channel.value}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
          {variant === "centered" && form}
        </div>
      )}
    </SectionShell>
  )
}
