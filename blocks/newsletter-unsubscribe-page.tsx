import { PreferenceCenter } from "@/components/opngw/preference-center"
import { UnsubscribeForm } from "@/components/opngw/unsubscribe-form"
import { NewsletterPublicShell, newsletterLists } from "@/examples/newsletter"
import {
  resubscribe,
  savePreferences,
  unsubscribe,
  unsubscribeAll,
} from "@/examples/newsletter-actions-public"

/**
 * The page the `{{unsubscribe_url}}` link opens: unsubscribe from single lists or from all with
 * an optional reason (and resubscribe afterwards), and below it the preference center for those
 * who would rather get fewer emails.
 */
export default function NewsletterUnsubscribePageBlock() {
  const lists = newsletterLists.filter((l) => l.public)
  return (
    <NewsletterPublicShell>
      <UnsubscribeForm
        className="max-w-none"
        action={unsubscribe}
        resubscribeAction={resubscribe}
        token="tok_unsub_42"
        email="maya@example.com"
        lists={lists}
      />
      <PreferenceCenter
        className="max-w-none"
        action={savePreferences}
        unsubscribeAllAction={unsubscribeAll}
        token="tok_unsub_42"
        email="maya@example.com"
        lists={lists}
        subscribed={["product", "events"]}
        frequency="all"
      />
    </NewsletterPublicShell>
  )
}
