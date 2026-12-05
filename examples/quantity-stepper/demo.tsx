"use client"

import * as React from "react"

import { QuantityStepper } from "@/components/opngw/quantity-stepper"

/** The default stepper with a stock of 5: + stops at the stock with a hint. */
export default function QuantityStepperDemo() {
  const [value, setValue] = React.useState(3)
  return <QuantityStepper value={value} onValueChange={setValue} max={5} />
}
