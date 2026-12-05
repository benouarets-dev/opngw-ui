"use client"

import { DeviceApproval } from "@/components/opngw/device-approval"
import { fail, save } from "@/examples/action-form/actions"

/**
 * German labels, and an approve action that fails: the form shows its error next to the
 * buttons, so the user can deny instead or try again.
 */
export default function DeviceApprovalGermanFailing() {
  return (
    <DeviceApproval
      code="KQRT-ZPLX"
      client="opngw-Kommandozeile auf „build-runner-04“"
      access="Anwendungen bereitstellen und Protokolle lesen, mit Ihren Rechten im Mandanten „Larkspur Produktion“."
      requested="5. Dez. 2026, 10:42"
      expires="5. Dez. 2026, 10:57"
      approve={fail}
      deny={save}
      labels={{
        code: "Code",
        client: "Client",
        access: "Darf dann",
        requested: "Angefragt",
        expires: "Läuft ab",
        approve: "Bestätigen",
        deny: "Ablehnen",
      }}
    />
  )
}
