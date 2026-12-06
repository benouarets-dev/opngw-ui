import { UnsubscribeForm } from "@/components/opngw/unsubscribe-form"
import { newsletterLists } from "@/examples/newsletter"
import { resubscribe, unsubscribe } from "@/examples/newsletter-actions-public"

/**
 * The page behind `{{unsubscribe_url}}`: leave single lists or everything, say why, then
 * resubscribe from the confirmation if it was a mistake.
 */
export default function UnsubscribeFormDemo() {
  return (
    <UnsubscribeForm
      action={unsubscribe}
      resubscribeAction={resubscribe}
      token="tok_unsub_42"
      email="maya@example.com"
      lists={newsletterLists.slice(0, 3)}
    />
  )
}
