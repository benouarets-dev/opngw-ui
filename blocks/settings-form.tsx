"use client"

import { CheckIcon } from "lucide-react"
import * as React from "react"

import { AvatarGroup } from "@/components/opngw/avatar-group"
import { Breadcrumbs } from "@/components/opngw/breadcrumbs"
import { CheckboxCards } from "@/components/opngw/checkbox-cards"
import { ColorPicker } from "@/components/opngw/color-picker"
import { FormField } from "@/components/opngw/form-field"
import { MultiSelect } from "@/components/opngw/multi-select"
import { NumberInput } from "@/components/opngw/number-input"
import { PageHeader } from "@/components/opngw/page-header"
import { PasswordInput } from "@/components/opngw/password-input"
import { PhoneInput } from "@/components/opngw/phone-input"
import { RadioCards } from "@/components/opngw/radio-cards"
import { SectionCard } from "@/components/opngw/section-card"
import { SegmentedControl } from "@/components/opngw/segmented-control"
import { SelectBox } from "@/components/opngw/select-box"
import { SliderField } from "@/components/opngw/slider-field"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  channelChoices,
  labelOptions,
  planChoices,
  regions,
  team,
  viewSegments,
} from "@/examples/standard"

import { BASE, MockConsole } from "./mock"

/**
 * A settings page built from the standard forms items: general details with a counter, the
 * runtime (region, plan cards, autoscaling range, memory), access, notifications with a phone
 * number, appearance and a deploy password. A save bar appears with the first change; discard
 * restores the loaded values.
 */
export default function SettingsFormBlock() {
  const [dirty, setDirty] = React.useState(false)
  const [saved, setSaved] = React.useState(false)
  const [version, setVersion] = React.useState(0)
  const [name, setName] = React.useState("shop-web")
  const [description, setDescription] = React.useState(
    "The storefront of the Acme shop."
  )
  const change = () => {
    setDirty(true)
    setSaved(false)
  }
  const nameError = /^[a-z0-9-]+$/.test(name)
    ? undefined
    : "Use only a–z, 0–9 and -."

  return (
    <MockConsole pathname={`${BASE}/applications`}>
      <Breadcrumbs
        items={[
          { label: "acme", href: "#" },
          { label: "production", href: "#" },
          { label: "Applications", href: "#" },
          { label: "shop-web", href: "#" },
          { label: "Settings" },
        ]}
      />
      <PageHeader
        title="Settings"
        description="How shop-web runs, who may change it and who hears about it."
      />
      <form
        key={version}
        className="flex flex-col gap-6 pb-24"
        onChange={change}
        onSubmit={(event) => {
          event.preventDefault()
          if (nameError) return
          setDirty(false)
          setSaved(true)
        }}
      >
        <SectionCard
          title="General"
          description="Shown in the console and in notifications."
        >
          <div className="grid max-w-xl gap-5">
            <FormField
              label="Name"
              required
              description="Lower-case letters, digits and dashes."
              error={nameError}
              count={name.length}
              maxLength={32}
            >
              {(field) => (
                <Input
                  {...field}
                  name="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              )}
            </FormField>
            <FormField
              label="Description"
              optional
              count={description.length}
              maxLength={140}
            >
              {(field) => (
                <Textarea
                  {...field}
                  name="description"
                  rows={2}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              )}
            </FormField>
            <FormField label="Labels" description="Filter and group by them.">
              {(field) => (
                <MultiSelect
                  {...field}
                  name="labels"
                  options={labelOptions}
                  defaultValue={["production", "frontend"]}
                  creatable
                  onValueChange={change}
                />
              )}
            </FormField>
          </div>
        </SectionCard>

        <SectionCard
          title="Runtime"
          description="Changes apply with the next deployment."
        >
          <div className="grid gap-5">
            <FormField label="Region" required>
              {(field) => (
                <SelectBox
                  {...field}
                  name="region"
                  options={regions}
                  defaultValue="eu-central"
                  searchable
                  onValueChange={change}
                  className="max-w-xs"
                />
              )}
            </FormField>
            <FormField label="Plan">
              {(field) => (
                <RadioCards
                  aria-labelledby={field["aria-labelledby"]}
                  aria-describedby={field["aria-describedby"]}
                  name="plan"
                  choices={planChoices}
                  defaultValue="pro"
                  onValueChange={change}
                />
              )}
            </FormField>
            <div className="grid gap-5 md:grid-cols-2">
              <FormField
                label="Instances"
                description="Autoscaling keeps the count in this range."
              >
                {(field) => (
                  <SliderField
                    aria-labelledby={field["aria-labelledby"]}
                    aria-describedby={field["aria-describedby"]}
                    name="instances"
                    defaultValue={[2, 6]}
                    min={1}
                    max={12}
                    marks={[1, 4, 8, 12]}
                    onValueCommitted={change}
                  />
                )}
              </FormField>
              <FormField label="Memory per instance">
                {(field) => (
                  <NumberInput
                    {...field}
                    name="memory"
                    defaultValue={1024}
                    min={256}
                    max={16384}
                    step={256}
                    unit="MB"
                    onValueChange={change}
                    className="max-w-48"
                  />
                )}
              </FormField>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Notifications"
          description="Failed deployments and incidents."
        >
          <div className="grid gap-5">
            <FormField label="Channels">
              {(field) => (
                <CheckboxCards
                  aria-labelledby={field["aria-labelledby"]}
                  name="channels"
                  choices={channelChoices}
                  defaultValue={["email"]}
                  columns={4}
                  onValueChange={change}
                />
              )}
            </FormField>
            <FormField
              label="On-call phone"
              optional
              description="Called for incidents outside office hours."
            >
              {(field) => (
                <PhoneInput
                  {...field}
                  name="phone"
                  defaultValue="+4915112345678"
                  onValueChange={change}
                  className="max-w-sm"
                />
              )}
            </FormField>
          </div>
        </SectionCard>

        <SectionCard title="Appearance and access">
          <div className="grid gap-5 md:grid-cols-3">
            <FormField label="Accent colour">
              {(field) => (
                <ColorPicker
                  {...field}
                  name="color"
                  defaultValue="#6366f1"
                  onValueChange={change}
                />
              )}
            </FormField>
            <FormField label="Default view">
              {(field) => (
                <SegmentedControl
                  aria-labelledby={field["aria-labelledby"]}
                  name="view"
                  segments={viewSegments}
                  onValueChange={change}
                />
              )}
            </FormField>
            <FormField
              label="Maintainers"
              description="Can change these settings."
            >
              {() => <AvatarGroup people={team} />}
            </FormField>
          </div>
        </SectionCard>

        <SectionCard
          title="Deploy password"
          description="Asked before a deployment to production."
        >
          <FormField label="New password" className="max-w-sm">
            {(field) => (
              <PasswordInput
                {...field}
                name="password"
                autoComplete="new-password"
                showStrength
              />
            )}
          </FormField>
        </SectionCard>

        <div
          role="region"
          aria-label="Save changes"
          className="sticky bottom-4 z-10 mx-auto flex w-full max-w-2xl items-center gap-3 rounded-xl border bg-popover px-4 py-2.5 shadow-lg"
        >
          <span
            aria-live="polite"
            className="flex flex-1 items-center gap-1.5 text-sm text-muted-foreground"
          >
            {saved && <CheckIcon aria-hidden className="size-4 text-success" />}
            {dirty ? "Unsaved changes" : saved ? "Saved" : "No changes"}
          </span>
          <Button
            type="button"
            variant="ghost"
            disabled={!dirty}
            onClick={() => {
              setName("shop-web")
              setDescription("The storefront of the Acme shop.")
              setVersion((v) => v + 1)
              setDirty(false)
            }}
          >
            Discard
          </Button>
          <Button type="submit" disabled={!dirty || !!nameError}>
            Save changes
          </Button>
        </div>
      </form>
    </MockConsole>
  )
}
