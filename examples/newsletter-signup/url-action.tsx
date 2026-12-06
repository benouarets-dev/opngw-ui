import { NewsletterSignup } from "@/components/opngw/newsletter-signup"

/**
 * Without client JS: `action` is a URL, so the card is a plain `method="post"` form. The route
 * handler subscribes and redirects back with `?status=pending`; the page passes that outcome as
 * `state` – here the "check your inbox" result it then shows.
 */
export default function NewsletterSignupUrlAction() {
  return (
    <NewsletterSignup
      action="/api/newsletter/subscribe"
      listId="product"
      privacyHref="/privacy"
      state={{ status: "pending", email: "maya@example.com" }}
    />
  )
}
