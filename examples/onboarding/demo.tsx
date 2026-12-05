"use client"

import * as React from "react"

import { OnboardingChecklist } from "@/components/opngw/onboarding"

import { onboardingSteps } from "../page-kit"

/** The "get started" widget: tick tasks by hand, the first open task is expanded. */
export default function OnboardingDemo() {
  const [tasks, setTasks] = React.useState(
    onboardingSteps.map((s) => ({
      ...s,
      action: s.done ? undefined : { label: s.title, onSelect: () => {} },
    }))
  )
  return (
    <OnboardingChecklist
      className="w-full max-w-md"
      title="Get started with opngw"
      description="Five steps to a production-ready project."
      tasks={tasks}
      onToggle={(id, done) =>
        setTasks((t) => t.map((x) => (x.id === id ? { ...x, done } : x)))
      }
      onDismiss={() => {}}
    />
  )
}
