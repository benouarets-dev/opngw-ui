import { OnboardingProgress } from "@/components/opngw/onboarding"

/** The three progress styles: bar, segments and ring. */
export default function OnboardingProgressVariants() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <OnboardingProgress done={2} total={5} />
      <OnboardingProgress done={3} total={5} variant="segments" />
      <OnboardingProgress done={4} total={5} variant="ring" />
    </div>
  )
}
