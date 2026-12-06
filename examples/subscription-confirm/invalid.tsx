import { SubscriptionConfirm } from "@/components/opngw/subscription-confirm"

/** An invalid link; the resend form posts to a URL, so it works without JS. */
export default function SubscriptionConfirmInvalid() {
  return (
    <SubscriptionConfirm
      status="invalid"
      resendAction="/api/newsletter/resend"
      homeHref="/"
    />
  )
}
