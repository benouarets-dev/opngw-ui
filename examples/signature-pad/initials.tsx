"use client"

import * as React from "react"

import { SignaturePad } from "@/components/opngw/signature-pad"
import type { SignatureImage } from "@/components/opngw/signed-pdf"

/** The initials variant: a smaller pad, typed initials taken from the name. */
export default function SignaturePadInitials() {
  const [image, setImage] = React.useState<SignatureImage | null>(null)
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <SignaturePad
        variant="initials"
        name="Daniel Okafor"
        defaultMode="type"
        onAdopt={setImage}
      />
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.dataUrl}
          alt="Adopted initials"
          className="h-12 self-start rounded border bg-white p-1"
        />
      )}
    </div>
  )
}
