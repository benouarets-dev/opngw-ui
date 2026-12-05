import { Stepper } from "@/components/opngw/stepper"

/** Always vertical, e.g. in a narrow side panel; the labels come from `labels`. */
export default function StepperVertical() {
  return (
    <Stepper
      orientation="vertical"
      current={2}
      steps={["Repository", "Build settings", "Environment", "Deploy"]}
      labels={{ label: "Create application", done: "(completed)" }}
    />
  )
}
