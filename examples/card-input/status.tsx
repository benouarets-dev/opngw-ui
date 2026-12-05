"use client"

import * as React from "react"

import { type CardValue, CardInput } from "@/components/opngw/card-input"

/** Visa and Mastercard only, German labels, and `onChange` driving a live completeness line. */
export default function CardInputStatus() {
  const [value, setValue] = React.useState<CardValue | null>(null)
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <CardInput
        accepted={["visa", "mastercard"]}
        now={new Date("2026-12-05T00:00:00Z")}
        onChange={setValue}
        labels={{
          number: "Kartennummer",
          expiry: "Gültig bis (MM/JJ)",
          expiryPlaceholder: "MM / JJ",
          cvc: "Prüfnummer",
          invalidNumber: "Diese Kartennummer ist ungültig.",
          invalidExpiry: "Bitte als MM/JJ eingeben.",
          expired: "Diese Karte ist abgelaufen.",
          invalidCvc: "Bitte die {n}-stellige Prüfnummer eingeben.",
          accepted: "Akzeptierte Karten",
        }}
      />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {value?.complete
          ? `Bereit: ${value.brand ?? "Karte"} endet auf ${value.number.slice(-4)}`
          : "Noch nicht vollständig"}
      </p>
    </div>
  )
}
