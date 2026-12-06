import { UnsubscribeForm } from "@/components/opngw/unsubscribe-form"
import { resubscribe } from "@/examples/newsletter-actions-public"

/** The confirmation a page shows after a URL post (`state`), with the resubscribe button. */
export default function UnsubscribeFormDone() {
  return (
    <UnsubscribeForm
      action="/api/newsletter/unsubscribe"
      resubscribeAction={resubscribe}
      token="tok_unsub_42"
      state={{ status: "unsubscribed", lists: ["Events"] }}
    />
  )
}
