import { SecretValue } from "@/components/opngw/secret-value"

/** `masked` hides the value until revealed; copying works either way. */
export default function SecretValueMasked() {
  return (
    <SecretValue
      className="max-w-lg"
      masked
      value="whsec_9f2c41d7e8a64b0c93d1f5e27a8b6c40"
      labels={{
        title: "Webhook signing secret",
        description: "Store it in your receiver's environment.",
      }}
    />
  )
}
