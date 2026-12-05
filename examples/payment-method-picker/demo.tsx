"use client"

import { CardBrandMark, CardInput } from "@/components/opngw/card-input"
import { IbanInput } from "@/components/opngw/iban-input"
import { PaymentMethodPicker } from "@/components/opngw/payment-method-picker"

/** The payment step of a checkout: card or SEPA direct debit, each with its own fields. */
export default function PaymentMethodPickerDemo() {
  return (
    <PaymentMethodPicker
      className="w-full max-w-md"
      methods={[
        {
          id: "card",
          label: "Credit or debit card",
          marks: (
            <>
              <CardBrandMark brand="visa" />
              <CardBrandMark brand="mastercard" />
              <CardBrandMark brand="amex" />
            </>
          ),
          children: (
            <CardInput
              accepted={["visa", "mastercard", "amex"]}
              now={new Date("2026-12-05T00:00:00Z")}
            />
          ),
        },
        {
          id: "sepa",
          label: "SEPA direct debit",
          description: "Debited from your bank account in 1–2 days.",
          children: <IbanInput />,
        },
        {
          id: "invoice",
          label: "Invoice",
          description: "Pay within 14 days of delivery.",
        },
      ]}
    />
  )
}
