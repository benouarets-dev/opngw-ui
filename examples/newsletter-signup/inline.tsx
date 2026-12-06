import { NewsletterSignup } from "@/components/opngw/newsletter-signup"
import { subscribeNewsletter } from "@/examples/newsletter-actions-public"

/** Inline, e.g. in a blog footer: one list (hidden), email and button in a row on wide containers. */
export default function NewsletterSignupInline() {
  return (
    <NewsletterSignup
      variant="inline"
      action={subscribeNewsletter}
      listId="engineering"
      privacyHref="/privacy"
      hidden={{ source: "blog-footer" }}
    />
  )
}
