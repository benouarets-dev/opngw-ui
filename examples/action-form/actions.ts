// Stand-ins for Server Actions in the examples: they wait a moment and answer.
import type { FormState } from "@/components/opngw/action-form"

const wait = () => new Promise((resolve) => setTimeout(resolve, 600))

export async function save(): Promise<FormState> {
  await wait()
  return { ok: true }
}

export async function fail(): Promise<FormState> {
  await wait()
  return { error: "The name is already taken." }
}

export async function createToken(): Promise<FormState> {
  await wait()
  return { ok: true, secret: "opngw_pat_example_not_a_real_token" }
}
