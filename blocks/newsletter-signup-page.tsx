import { NewsletterSignup } from "@/components/opngw/newsletter-signup"
import Link from "@/examples/client-link"
import { NewsletterPublicShell, newsletterLists } from "@/examples/newsletter"
import { subscribeNewsletter } from "@/examples/newsletter-actions-public"

/**
 * The public signup page, server-first: a card with email, name, the public lists, the consent
 * checkbox with the privacy link and a honeypot, posting to a Server Action (also without
 * JavaScript); afterwards it asks to check the inbox for the double opt-in email.
 */
export default function NewsletterSignupPageBlock() {
  return (
    <NewsletterPublicShell>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Get Northwind Notes
        </h1>
        <p className="text-muted-foreground">
          Product news and deep dives from the team. No spam, unsubscribe any
          time.
        </p>
      </div>
      <NewsletterSignup
        action={subscribeNewsletter}
        askName
        lists={newsletterLists.filter((l) => l.public)}
        privacyHref="/privacy"
        linkAs={Link}
      />
    </NewsletterPublicShell>
  )
}
