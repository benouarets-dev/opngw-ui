// A stand-in for a Server Action that validates on the "server": it waits a moment, runs a check
// per field name over the posted values and answers with `fieldErrors` or `{ ok: true }`.
import type { Action } from "@/components/opngw/action-form"

/** One check per field name; it gets every value posted under that name. */
export type FieldChecks = Record<
  string,
  (values: string[]) => string | undefined
>

/** An action running `checks`; `onPosted` gets the posted entries (shown by the examples). */
export function validated(
  checks: FieldChecks,
  onPosted?: (posted: string) => void
): Action {
  return async (_state, data) => {
    await new Promise((resolve) => setTimeout(resolve, 500))
    onPosted?.(
      JSON.stringify(
        [...data.entries()].map(([k, v]) => `${k}=${String(v)}`),
        null,
        0
      )
    )
    const fieldErrors = Object.fromEntries(
      Object.entries(checks)
        .map(([name, check]) => [name, check(data.getAll(name).map(String))])
        .filter(([, error]) => error)
    ) as Record<string, string>
    return Object.keys(fieldErrors).length > 0 ? { fieldErrors } : { ok: true }
  }
}
