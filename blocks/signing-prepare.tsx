"use client"

import { SigningDemo } from "@/examples/signing"

/**
 * Preparing an envelope like DocuSign or Adobe Sign: upload a PDF (or take the sample contract),
 * add recipients with roles, colours and signing order, drag fields onto the pages for each of
 * them, and send. The demo keeps going in memory: sign as each recipient, watch the audit trail
 * and download the stamped PDF with its certificate.
 */
export default function SigningPrepareBlock() {
  return <SigningDemo start="prepare" />
}
