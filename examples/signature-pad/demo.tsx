"use client"

import * as React from "react"

import { SignaturePad } from "@/components/opngw/signature-pad"
import type { SignatureImage } from "@/components/opngw/signed-pdf"

/** Draw, type or upload a signature; the adopted PNG appears below with its size. */
export default function SignaturePadDemo() {
  const [image, setImage] = React.useState<SignatureImage | null>(null)
  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <SignaturePad name="Maya Fischer" onAdopt={setImage} />
      {image && (
        <figure className="flex flex-col items-start gap-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.dataUrl}
            alt="Adopted signature"
            className="h-16 rounded border bg-white p-1"
          />
          <figcaption className="text-xs text-muted-foreground">
            {image.kind}, {image.width} × {image.height} px
            {image.path
              ? `, ${image.path.length} characters of SVG path data`
              : ""}
          </figcaption>
        </figure>
      )}
    </div>
  )
}
