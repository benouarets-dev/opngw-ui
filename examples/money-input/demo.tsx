"use client"

import * as React from "react"

import { formatMoney } from "@/components/opngw/commerce-format"
import { MoneyInput } from "@/components/opngw/money-input"

/** Integer cents in, integer cents out; formatted while not focused. */
export default function MoneyInputDemo() {
  const [usd, setUsd] = React.useState<number | null>(129900)
  const [eur, setEur] = React.useState<number | null>(4990)
  return (
    <div className="grid w-full max-w-md gap-4">
      <label className="grid gap-1 text-sm">
        Price (en-US, USD)
        <MoneyInput value={usd} onValueChange={setUsd} />
        <span className="text-xs text-muted-foreground tabular-nums">
          value = {String(usd)} cents
        </span>
      </label>
      <label className="grid gap-1 text-sm">
        Preis (de-DE, EUR)
        <MoneyInput
          value={eur}
          onValueChange={setEur}
          locale="de-DE"
          currency="EUR"
        />
        <span className="text-xs text-muted-foreground tabular-nums">
          {eur === null
            ? "—"
            : formatMoney(eur, { locale: "de-DE", currency: "EUR" })}
        </span>
      </label>
      <label className="grid gap-1 text-sm">
        Yen (no minor unit)
        <MoneyInput
          defaultValue={4800}
          locale="ja-JP"
          currency="JPY"
          size="sm"
        />
      </label>
    </div>
  )
}
