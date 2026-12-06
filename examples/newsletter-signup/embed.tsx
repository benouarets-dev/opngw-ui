import { NewsletterSignup } from "@/components/opngw/newsletter-signup"
import { newsletterLists } from "@/examples/newsletter"

/**
 * The embed snippet: plain HTML with inline styles that posts to the signup URL, for websites
 * outside the app; `newsletterEmbedSnippet()` returns the same string on the server.
 */
export default function NewsletterSignupEmbed() {
  return (
    <NewsletterSignup
      variant="embed"
      action="https://newsletter.example.com/subscribe"
      lists={newsletterLists.filter((l) => l.public)}
      askName
      privacyHref="https://example.com/privacy"
    />
  )
}
