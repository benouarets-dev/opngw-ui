"use client"

// Stand-ins for Server Actions in the "server" examples. The docs site is a static export, so it
// cannot run real Server Actions; a page of a console passes its own `"use server"` functions in
// their place. Because this module is a client module, a Server Component example may import
// these functions and hand them to client items as props (they travel as client references, like
// a Server Action would), so the examples stay free of "use client".
import type { FormState } from "@/components/opngw/action-form"

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

/** Answers `{ ok: true }` after a moment. */
export async function done(): Promise<FormState> {
  await wait()
  return { ok: true }
}

/** Answers with an error after a moment. */
export async function failed(): Promise<FormState> {
  await wait()
  return { error: "The server did not answer. Please try again." }
}

/** Creates an API key: answers with its one-time secret. */
export async function createApiKey(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  const name = String(data.get("name") ?? "").trim()
  if (!name) return { fieldErrors: { name: "Enter a name." } }
  if (data.getAll("scopes").length === 0)
    return { error: "Choose at least one scope." }
  const slug = name.replace(/\W/g, "").slice(0, 4).toLowerCase() || "key"
  return { ok: true, secret: `opngw_live_${slug}Xk29fQ7mLw81vRt3` }
}

/** Sends invitations: refuses addresses at example.org to show the error state. */
export async function inviteMembers(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  const emails = data
    .getAll("emails")
    .flatMap((v) => String(v).split(/[\s,;]+/))
    .filter(Boolean)
  if (emails.some((e) => e.endsWith("@example.org")))
    return { error: "example.org does not accept invitations." }
  return { ok: true }
}
