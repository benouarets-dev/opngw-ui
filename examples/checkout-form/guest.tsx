"use client"

import { CardBrandMark, CardInput } from "@/components/opngw/card-input"
import { CheckoutForm } from "@/components/opngw/checkout-form"
import { PaymentMethodPicker } from "@/components/opngw/payment-method-picker"
import { done } from "@/examples/use-cases"

/** A guest checkout: email for the confirmation, a payment picker and the total above the button. */
export default function CheckoutFormGuest() {
  return (
    <CheckoutForm
      placeOrder={done}
      collectEmail
      defaults={{ country: "Germany" }}
      className="w-full max-w-lg"
      payment={
        <PaymentMethodPicker
          methods={[
            {
              id: "card",
              label: "Credit or debit card",
              marks: (
                <>
                  <CardBrandMark brand="visa" />
                  <CardBrandMark brand="mastercard" />
                </>
              ),
              children: (
                <CardInput
                  accepted={["visa", "mastercard"]}
                  now={new Date("2026-12-05T00:00:00Z")}
                />
              ),
            },
            {
              id: "invoice",
              label: "Invoice",
              description: "Pay within 14 days of delivery.",
            },
          ]}
        />
      }
      summary={
        <div className="flex items-baseline justify-between gap-4 border-t pt-4">
          <span className="text-sm text-muted-foreground">
            Total incl. €8.45 VAT
          </span>
          <span className="text-lg font-semibold tabular-nums">€52.90</span>
        </div>
      }
    />
  )
}
