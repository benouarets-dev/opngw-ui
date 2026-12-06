"use client"

// Stand-ins for the Server Actions of the subscriber list and the audience manager examples. The
// docs site is a static export; a console passes its own `"use server"` functions instead. As a
// client module, a Server Component example may hand these to client items as props.
import type { FormState } from "@/components/opngw/action-form"

const wait = (ms = 600) => new Promise((resolve) => setTimeout(resolve, ms))

/** Bulk actions: answers `{ ok: true }` when at least one id came along. */
export async function bulkSubscribers(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  if (data.getAll("ids").length === 0) return { error: "Select subscribers." }
  return { ok: true }
}

/** The import: checks that a file and a mapping with an email column came along. */
export async function importSubscribers(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait(900)
  const file = data.get("file")
  if (!(file instanceof File) || file.size === 0)
    return { error: "Choose a CSV file." }
  const mapping = JSON.parse(String(data.get("mapping") ?? "{}")) as {
    columns?: { target: string }[]
  }
  if (!mapping.columns?.some((c) => c.target === "email"))
    return { error: "Map one column to Email." }
  return { ok: true }
}

/** List and segment changes: refuses an empty name. */
export async function saveAudience(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  if (data.has("name") && !String(data.get("name")).trim())
    return { fieldErrors: { name: "Enter a name." }, error: "Enter a name." }
  return { ok: true }
}
