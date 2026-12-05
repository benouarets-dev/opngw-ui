"use client"

import {
  DatabaseIcon,
  GitBranchIcon,
  GlobeIcon,
  RocketIcon,
} from "lucide-react"
import * as React from "react"

import { WelcomeDialog } from "@/components/opngw/onboarding"
import { Button } from "@/components/ui/button"

/** The first-login welcome dialog with a picture and four highlights. */
export default function OnboardingWelcome() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Show the welcome dialog</Button>
      <WelcomeDialog
        open={open}
        onOpenChange={setOpen}
        title="Welcome to opngw, Mara"
        description="Your own cloud: applications, databases and storage on your servers."
        media={
          <div className="flex size-full items-center justify-center bg-[linear-gradient(135deg,color-mix(in_oklab,var(--chart-1)_30%,transparent),color-mix(in_oklab,var(--chart-3)_30%,transparent))]">
            <RocketIcon className="size-12 text-foreground/70" />
          </div>
        }
        features={[
          {
            icon: GitBranchIcon,
            title: "Git deploys",
            description: "Push to main, get a URL.",
          },
          {
            icon: DatabaseIcon,
            title: "Databases",
            description: "SQLite and PostgreSQL.",
          },
          {
            icon: GlobeIcon,
            title: "Domains",
            description: "TLS certificates included.",
          },
          {
            icon: RocketIcon,
            title: "Previews",
            description: "One per pull request.",
          },
        ]}
      />
    </>
  )
}
