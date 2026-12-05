"use client"

import { SigningDemo } from "@/examples/signing"

/**
 * Envelopes in every status with search and filters, and one envelope's detail: recipients in
 * routing order, dates, expiry and reminders, remind, resend, void and download, and the audit
 * trail with IP addresses and user agents. "Sign as" walks the open envelope to completion.
 */
export default function SigningEnvelopesBlock() {
  return <SigningDemo start="envelopes" />
}
