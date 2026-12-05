"use client"

import * as React from "react"

import { SetupWizard } from "@/components/opngw/onboarding"
import { Input } from "@/components/ui/input"

/** A setup wizard: a required name, an optional step, Back / Skip / Continue / Finish. */
export default function OnboardingWizard() {
  const [name, setName] = React.useState("")
  const [done, setDone] = React.useState(false)
  if (done)
    return (
      <p role="status" className="text-sm">
        Project <b>{name}</b> created.
      </p>
    )
  return (
    <SetupWizard
      className="w-full"
      onFinish={() => setDone(true)}
      steps={[
        {
          id: "name",
          title: "Name your project",
          description: "Used in URLs, so lowercase letters, digits and dashes.",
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
          id: "repo",
          title: "Connect a repository",
          description: "Optional: deploy on every push.",
          optional: true,
          content: (
            <p className="text-sm text-muted-foreground">
              GitHub, GitLab or Forgejo. You can do this later.
            </p>
          ),
        },
        {
          id: "region",
          title: "Pick a region",
          content: (
            <p className="text-sm text-muted-foreground">
              eu-central (Frankfurt)
            </p>
          ),
        },
      ]}
    />
  )
}
