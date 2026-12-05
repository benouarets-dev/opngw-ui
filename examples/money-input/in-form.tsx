"use client"

import { MoneyInput } from "@/components/opngw/money-input"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/** Inside a form: a labelled field posting cents as `refund`, clamped between €0.01 and €52.90. */
export default function MoneyInputInForm() {
  return (
    <form className="w-full max-w-xs">
      <Field>
        <FieldLabel htmlFor="refund-amount">Refund amount</FieldLabel>
        <MoneyInput
          id="refund-amount"
          name="refund"
          locale="de-DE"
          currency="EUR"
          defaultValue={5290}
          min={1}
          max={5290}
          required
        />
        <FieldDescription>At most the order total of 52,90 €.</FieldDescription>
      </Field>
    </form>
  )
}
