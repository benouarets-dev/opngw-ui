"use client"

import { WalletIcon } from "lucide-react"

import { IbanInput } from "@/components/opngw/iban-input"
import { PaymentMethodPicker } from "@/components/opngw/payment-method-picker"

/** SEPA preselected, a wallet with its own icon, and invoice unavailable for this order. */
export default function PaymentMethodPickerUnavailable() {
  return (
    <PaymentMethodPicker
      className="w-full max-w-md"
      defaultValue="sepa"
      methods={[
        {
          id: "sepa",
          label: "SEPA direct debit",
          description: "Debited from your bank account in 1–2 days.",
          children: <IbanInput />,
        },
        {
          id: "wallet",
          label: "Wallet",
          description: "Confirm the payment in your wallet app.",
          icon: WalletIcon,
        },
        {
          id: "invoice",
          label: "Invoice",
          description: "Available for orders up to €500.",
          disabled: true,
        },
      ]}
    />
  )
}
