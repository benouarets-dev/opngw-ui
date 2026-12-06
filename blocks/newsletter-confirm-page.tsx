import { SubscriptionConfirm } from "@/components/opngw/subscription-confirm"
import Link from "@/examples/client-link"
import { NewsletterPublicShell } from "@/examples/newsletter"

/**
 * The double opt-in landing page the `{{confirm_url}}` link opens: the server checks the token
 * and renders the outcome (here: confirmed, with the lists and a link to the preferences); an
 * expired or invalid token shows a resend form instead.
 */
export default function NewsletterConfirmPageBlock() {
  return (
    <NewsletterPublicShell>
      <SubscriptionConfirm
        status="confirmed"
        email="maya@example.com"
        lists={["Product news", "Engineering blog"]}
        homeHref="/"
        preferencesHref="/newsletter/preferences"
        linkAs={Link}
      />
    </NewsletterPublicShell>
  )
}
