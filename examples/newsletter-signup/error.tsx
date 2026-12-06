import { NewsletterSignup } from "@/components/opngw/newsletter-signup"

/** An error from the server above the button; the form stays as it was. */
export default function NewsletterSignupError() {
  return (
    <NewsletterSignup
      action="/api/newsletter/subscribe"
      listId="product"
      privacyHref="/privacy"
      state={{
        status: "error",
        message: "We could not reach the mail server. Please try again.",
      }}
    />
  )
}
