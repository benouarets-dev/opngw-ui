"use client"

import { SigningDemo } from "@/examples/signing"

/**
 * The signer's view of a three-page service agreement: e-sign consent, Start and Next field
 * through initials, signature and name, signature adopted once and reused, Decline with a
 * reason, Finish. Afterwards the envelope waits for the second signer; sign as them too and
 * download the stamped PDF with its audit certificate.
 */
export default function SigningSignBlock() {
  return <SigningDemo start="sign" />
}
