import { SubscriptionConfirm } from "@/components/opngw/subscription-confirm"

/** The link was clicked before: already confirmed. */
export default function SubscriptionConfirmAlready() {
  return (
    <SubscriptionConfirm
      status="already"
      homeHref="/"
      preferencesHref="/newsletter/preferences"
    />
  )
}
