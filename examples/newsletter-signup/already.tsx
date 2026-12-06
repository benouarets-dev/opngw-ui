import { NewsletterSignup } from "@/components/opngw/newsletter-signup"

/** The "already subscribed" outcome with a link to the preference center. */
export default function NewsletterSignupAlready() {
  return (
    <NewsletterSignup
      action="/api/newsletter/subscribe"
      listId="product"
      preferencesHref="/newsletter/preferences"
      state={{ status: "already" }}
    />
  )
}
