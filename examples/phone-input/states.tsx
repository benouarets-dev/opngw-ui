"use client"

import { PhoneInput } from "@/components/opngw/phone-input"

/**
 * Empty with a UK default, invalid (too short for Germany) with German labels, small, and
 * disabled.
 */
export default function PhoneInputStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <PhoneInput aria-label="Phone" defaultCountry="GB" />
      <PhoneInput
        aria-label="Telefon"
        defaultValue="+49301234"
        aria-invalid
        labels={{
          country: "Land",
          search: "Länder suchen…",
          empty: "Kein Land gefunden.",
          number: "Telefonnummer",
          length: "Nummern in {country} haben {min}–{max} Ziffern.",
        }}
      />
      <PhoneInput aria-label="Mobile" size="sm" defaultValue="+33612345678" />
      <PhoneInput aria-label="Office" defaultValue="+41441234567" disabled />
    </div>
  )
}
