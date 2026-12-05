"use client"

import { SetupWizard } from "@/components/opngw/onboarding"

/** The wizard with the steps on top, started on step 2. */
export default function OnboardingHorizontal() {
  return (
    <SetupWizard
      className="w-full max-w-2xl"
      orientation="horizontal"
      defaultStep={1}
      steps={["Account", "Team", "Project", "Deploy"].map((t, i) => ({
        id: t.toLowerCase(),
        title: t,
        content: (
          <p className="text-sm text-muted-foreground">
            Step {i + 1}: set up your {t.toLowerCase()}.
          </p>
        ),
      }))}
    />
  )
}
