import { Stepper } from "@/components/opngw/stepper"

/**
 * Five steps with long German labels on the last one: the labels wrap under their markers
 * instead of pushing the row wider than a narrow screen.
 */
export default function StepperLongLabels() {
  return (
    <div className="w-full max-w-2xl">
      <Stepper
        label="Domain einrichten"
        current={4}
        steps={[
          "Domain eingeben",
          "DNS-Einträge prüfen",
          "Eigentum bestätigen",
          "Zertifikat ausstellen",
          "Weiterleitung von www auf die Hauptdomain aktivieren",
        ]}
      />
    </div>
  )
}
