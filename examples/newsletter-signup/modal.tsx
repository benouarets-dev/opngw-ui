import { NewsletterSignup } from "@/components/opngw/newsletter-signup"
import { newsletterLists } from "@/examples/newsletter"
import { subscribeNewsletter } from "@/examples/newsletter-actions-public"

/** The modal: a button opens the form in a dialog, with an extra company field. */
export default function NewsletterSignupModal() {
  return (
    <NewsletterSignup
      variant="modal"
      action={subscribeNewsletter}
      lists={newsletterLists.filter((l) => l.public)}
      fields={[
        { name: "company", label: "Company", autoComplete: "organization" },
      ]}
      privacyHref="/privacy"
    />
  )
}
