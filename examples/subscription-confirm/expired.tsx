import { SubscriptionConfirm } from "@/components/opngw/subscription-confirm"
import { resendConfirmation } from "@/examples/newsletter-actions-public"

/**
 * Server-first: the page checked the token and found it expired; the resend form posts `email`
 * and the hidden `token` to a Server Action (stand-in) and shows "check your inbox" in place.
 */
export default function SubscriptionConfirmExpired() {
  return (
    <SubscriptionConfirm
      status="expired"
      email="maya@example.com"
      token="tok_7f3a"
      resendAction={resendConfirmation}
      homeHref="/"
    />
  )
}
