"use client"

// Stand-ins for the campaign editor's Server Actions in the examples (the docs site is a static
// export). A console passes its own `"use server"` functions with the same signature.
import type { FormState } from "@/components/opngw/action-form"

const wait = (ms = 700) => new Promise((resolve) => setTimeout(resolve, ms))

/** Saves the draft; refuses an empty subject. */
export async function saveCampaign(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  if (!String(data.get("subject") ?? "").trim())
    return { error: "Enter a subject." }
  return { ok: true }
}

/** Sends a test; refuses addresses at example.org to show the error state. */
export async function sendTestEmail(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  const email = String(data.get("testEmail") ?? "")
  if (email.endsWith("@example.org"))
    return { error: "example.org does not accept test emails." }
  return { ok: true }
}

/** Schedules the send; refuses a time in the past. */
export async function scheduleCampaign(
  _state: FormState,
  data: FormData
): Promise<FormState> {
  await wait()
  const at = Date.parse(
    `${data.get("scheduleDate")}T${data.get("scheduleTime")}:00Z`
  )
  if (Number.isNaN(at) || at < Date.now())
    return { error: "Choose a time in the future." }
  return { ok: true }
}

/** Starts sending. */
export async function sendCampaign(): Promise<FormState> {
  await wait(1000)
  return { ok: true }
}
