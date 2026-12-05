"use client"

import {
  DatabaseIcon,
  GitBranchIcon,
  GlobeIcon,
  MapIcon,
  RocketIcon,
} from "lucide-react"
import * as React from "react"

import { AnnouncementBanner } from "@/components/opngw/announcement"
import { EmptyState } from "@/components/opngw/empty-state"
import {
  OnboardingChecklist,
  SetupWizard,
  WelcomeDialog,
} from "@/components/opngw/onboarding"
import { PageHeader } from "@/components/opngw/page-header"
import { ProductTour } from "@/components/opngw/product-tour"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { onboardingSteps } from "@/examples/page-kit"

import { MockConsole } from "./mock"

/**
 * The first visit to the console: a welcome dialog, a setup wizard for the first project, the
 * "get started" checklist that ticks itself as steps finish, and a product tour of the overview.
 */
export default function PageOnboardingBlock() {
  const [welcome, setWelcome] = React.useState(true)
  const [tour, setTour] = React.useState(false)
  const [tasks, setTasks] = React.useState(
    onboardingSteps.map((s, i) => ({ ...s, done: i === 0 }))
  )
  const [name, setName] = React.useState("")
  const [created, setCreated] = React.useState(false)
  const done = (id: string) =>
    setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: true } : x)))
  return (
    <MockConsole pathname="/t/acme-production">
      <AnnouncementBanner
        tone="gradient"
        icon={MapIcon}
        className="-mt-4 rounded-lg border"
        href="#"
        linkLabel="Take the tour"
      >
        New here? A one-minute tour shows you around.
      </AnnouncementBanner>
      <PageHeader
        title="Welcome, Mara"
        description="Let's get your first project live."
      >
        <Button id="onb-tour" variant="outline" onClick={() => setTour(true)}>
          <MapIcon data-icon="inline-start" />
          Tour
        </Button>
      </PageHeader>
      <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
        <div id="onb-main" className="flex flex-col gap-6">
          {created ? (
            <EmptyState
              variant="first-use"
              icon={RocketIcon}
              title={`${name} is deploying`}
              description="Your first build takes about a minute. Meanwhile, add a domain."
            >
              <Button onClick={() => done("domain")}>Add a domain</Button>
            </EmptyState>
          ) : (
            <SetupWizard
              onFinish={() => {
                setCreated(true)
                done("deploy")
              }}
              steps={[
                {
                  id: "name",
                  title: "Name",
                  description: "Lowercase letters, digits and dashes.",
                  valid: /^[a-z0-9-]{2,}$/.test(name),
                  content: (
                    <Input
                      aria-label="Project name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="my-app"
                    />
                  ),
                },
                {
                  id: "source",
                  title: "Source",
                  optional: true,
                  description: "Import a repository or start from a template.",
                  content: (
                    <div className="grid gap-2 sm:grid-cols-3">
                      {[
                        { icon: GitBranchIcon, label: "Git repository" },
                        { icon: RocketIcon, label: "Template" },
                        { icon: DatabaseIcon, label: "Empty" },
                      ].map((o) => (
                        <button
                          key={o.label}
                          type="button"
                          className="flex flex-col items-center gap-2 rounded-lg border p-4 text-sm hover:bg-muted"
                        >
                          <o.icon className="size-5" aria-hidden />
                          {o.label}
                        </button>
                      ))}
                    </div>
                  ),
                },
                {
                  id: "deploy",
                  title: "Deploy",
                  description: "Everything is ready.",
                  content: (
                    <p className="text-sm text-muted-foreground">
                      We build and deploy to eu-central.
                    </p>
                  ),
                },
              ]}
            />
          )}
        </div>
        <OnboardingChecklist
          title="Get started"
          progress="ring"
          className="self-start"
          tasks={tasks.map((t) => ({
            ...t,
            action: t.done
              ? undefined
              : { label: "Do it now", onSelect: () => done(t.id) },
          }))}
          onToggle={(id, d) =>
            setTasks((t) => t.map((x) => (x.id === id ? { ...x, done: d } : x)))
          }
        />
      </div>
      <WelcomeDialog
        open={welcome}
        onOpenChange={setWelcome}
        title="Welcome to opngw"
        description="Applications, databases and storage on your own servers."
        onStart={() => setTour(true)}
        features={[
          {
            icon: GitBranchIcon,
            title: "Git deploys",
            description: "Push to deploy.",
          },
          {
            icon: DatabaseIcon,
            title: "Databases",
            description: "SQLite and PostgreSQL.",
          },
          { icon: GlobeIcon, title: "Domains", description: "TLS included." },
          {
            icon: RocketIcon,
            title: "Previews",
            description: "Per pull request.",
          },
        ]}
      />
      <ProductTour
        open={tour}
        onOpenChange={setTour}
        steps={[
          {
            id: "a",
            title: "A quick tour",
            body: "Three stops, about a minute.",
          },
          {
            id: "b",
            target: "#onb-main",
            placement: "right",
            title: "Create a project",
            body: "The wizard takes you from a name to a deployment.",
          },
          {
            id: "c",
            target: "[data-slot=onboarding-checklist]",
            placement: "left",
            title: "Your checklist",
            body: "Tasks tick themselves as you finish them.",
          },
          {
            id: "d",
            target: "#onb-tour",
            placement: "bottom",
            title: "Come back any time",
            body: "Start the tour again from here.",
          },
        ]}
      />
    </MockConsole>
  )
}
