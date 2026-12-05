"use client"

import * as React from "react"

import { QuantityStepper } from "@/components/opngw/quantity-stepper"

/** Pill, ghost and removable steppers in three sizes; − at 1 turns into a trash button. */
export default function StepperVariants() {
  const [a, setA] = React.useState(1)
  const [b, setB] = React.useState(2)
  const [c, setC] = React.useState(1)
  const [removed, setRemoved] = React.useState(false)
  return (
    <div className="flex flex-wrap items-start gap-6">
      <QuantityStepper
        value={a}
        onValueChange={setA}
        variant="pill"
        size="lg"
      />
      <QuantityStepper
        value={b}
        onValueChange={setB}
        variant="ghost"
        size="sm"
        max={10}
      />
      {removed ? (
        <button
          type="button"
          className="text-sm underline"
          onClick={() => setRemoved(false)}
        >
          Undo remove
        </button>
      ) : (
        <QuantityStepper
          value={c}
          onValueChange={setC}
          removable
          onRemove={() => setRemoved(true)}
        />
      )}
    </div>
  )
}
