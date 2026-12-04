import { Stepper } from "@/components/opngw/stepper"

export default function StepperDemo() {
  return (
    <div className="w-full max-w-2xl">
      <Stepper
        label="Import"
        current={1}
        steps={["Upload", "Review", "Import"]}
      />
    </div>
  )
}
