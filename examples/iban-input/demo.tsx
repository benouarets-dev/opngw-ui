"use client"

import { IbanInput } from "@/components/opngw/iban-input"

/** Try DE89 3704 0044 0532 0130 00 (valid) or change a digit to see the checksum fail. */
export default function IbanInputDemo() {
  return <IbanInput withBic className="w-full max-w-sm" />
}
