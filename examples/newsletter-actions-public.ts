"use client"

// Stand-ins for the Server Actions of the public newsletter forms (the docs site is a static
// export). As a client module, Server Component examples may pass these functions to client
// items, the way a page passes its "use server" functions. Addresses ending in
// "@taken.example" are already subscribed, "@fail.example" fails.
import type { NewsletterSignupState } from "@/components/opngw/newsletter-signup"
import type { PreferenceState } from "@/components/opngw/preference-center"
import type { SubscriptionResendState } from "@/components/opngw/subscription-confirm"
import type { UnsubscribeState } from "@/components/opngw/unsubscribe-form"

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms))

/** Subscribes: double opt-in pending, already subscribed or an error. */
export async function subscribeNewsletter(
  _state: NewsletterSignupState,
  data: FormData
): Promise<NewsletterSignupState> {
  await wait()
  if (data.get("website")) return { status: "pending" }
  const email = String(data.get("email") ?? "").trim()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return { status: "error", message: "Enter a valid email address." }
  if (email.endsWith("@fail.example"))
    return {
      status: "error",
      message: "We could not reach the mail server. Please try again.",
    }
  if (email.endsWith("@taken.example")) return { status: "already", email }
  return { status: "pending", email }
}

/** Sends a new confirmation link. */
export async function resendConfirmation(
  _state: SubscriptionResendState,
  data: FormData
): Promise<SubscriptionResendState> {
  await wait()
  const email = String(data.get("email") ?? "")
  if (email.endsWith("@fail.example"))
    return { status: "error", message: "Sending failed. Please try again." }
  return { status: "sent" }
}

const LIST_NAMES: Record<string, string> = {
  product: "Product news",
  engineering: "Engineering blog",
  events: "Events",
  beta: "Beta testers",
}

/** Unsubscribes from the chosen lists or from all. */
export async function unsubscribe(
  _state: UnsubscribeState,
  data: FormData
): Promise<UnsubscribeState> {
  await wait()
  if (data.get("scope") === "all") return { status: "unsubscribed" }
  const lists = data
    .getAll("lists")
    .map((l) => LIST_NAMES[String(l)] ?? String(l))
  if (!lists.length)
    return {
      status: "error",
      message: "Choose at least one list, or all emails.",
    }
  return { status: "unsubscribed", lists }
}

/** Resubscribes. */
export async function resubscribe(): Promise<UnsubscribeState> {
  await wait()
  return { status: "resubscribed" }
}

/** Saves preferences; a new address answers with the pending confirmation. */
export async function savePreferences(
  _state: PreferenceState,
  data: FormData
): Promise<PreferenceState> {
  await wait()
  const newEmail = String(data.get("newEmail") ?? "").trim()
  if (newEmail.endsWith("@fail.example"))
    return { status: "error", message: "This address cannot receive email." }
  if (newEmail) return { status: "emailPending", message: newEmail }
  return { status: "saved" }
}

/** Unsubscribes from everything. */
export async function unsubscribeAll(): Promise<PreferenceState> {
  await wait()
  return { status: "unsubscribed" }
}
