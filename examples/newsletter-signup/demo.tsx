import { NewsletterSignup } from "@/components/opngw/newsletter-signup"
import Link from "@/examples/client-link"
import { newsletterLists } from "@/examples/newsletter"
import { subscribeNewsletter } from "@/examples/newsletter-actions-public"

/**
 * The card: email, optional name, the public lists as topics, consent with the privacy link and
 * a hidden honeypot. Try any address for "check your inbox", one at `@taken.example` for
 * "already subscribed" and one at `@fail.example` for the error.
 */
export default function NewsletterSignupDemo() {
  return (
    <NewsletterSignup
      action={subscribeNewsletter}
      askName
      lists={newsletterLists.filter((l) => l.public)}
      privacyHref="/privacy"
      preferencesHref="/newsletter/preferences"
      linkAs={Link}
    />
  )
}
