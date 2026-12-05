import { SecretValue } from "@/components/opngw/secret-value"

/**
 * German texts and a long value: a webhook signing secret wraps inside the alert instead of
 * overflowing at narrow widths.
 */
export default function SecretValueGerman() {
  return (
    <div className="w-full max-w-md">
      <SecretValue
        title="Signaturgeheimnis des Webhooks"
        description="Jetzt kopieren – es wird nur dieses eine Mal angezeigt."
        copyLabel="Geheimnis kopieren"
        value="whsec_example_4f9c2a7e1b8d3f6a0c5e9b2d7a4f1c8e3b6d9a2f5c8e1b4d7a0f3c6e9b2d5a8"
      />
    </div>
  )
}
