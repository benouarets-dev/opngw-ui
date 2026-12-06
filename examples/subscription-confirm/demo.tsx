import { SubscriptionConfirm } from "@/components/opngw/subscription-confirm"
import Link from "@/examples/client-link"

/** The link worked: the subscription is confirmed for two lists. */
export default function SubscriptionConfirmDemo() {
  return (
    <SubscriptionConfirm
      status="confirmed"
      lists={["Product news", "Engineering blog"]}
      homeHref="/"
      preferencesHref="/newsletter/preferences"
      linkAs={Link}
    />
  )
}
