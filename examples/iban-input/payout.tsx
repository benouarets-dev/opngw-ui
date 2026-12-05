"use client"

import * as React from "react"

import { type IbanValue, IbanInput } from "@/components/opngw/iban-input"

/** A payout account: no mandate text, German labels, and the parsed value below. */
export default function IbanInputPayout() {
  const [value, setValue] = React.useState<IbanValue | null>(null)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <IbanInput
        name="payout"
        mandate={false}
        onChange={setValue}
        labels={{
          holder: "Kontoinhaber",
          country: "Unbekannter Ländercode.",
          length: "Eine IBAN aus {country} hat {n} Zeichen.",
          checksum: "Diese IBAN ist ungültig; bitte auf Tippfehler prüfen.",
          valid: "Gültige IBAN",
        }}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {value?.valid
          ? `Auszahlung an ${value.holder || "—"} (${value.country}${value.sepa ? ", SEPA" : ""})`
          : "Noch keine gültige IBAN"}
      </p>
    </div>
  )
}
