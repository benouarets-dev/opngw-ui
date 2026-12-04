"use client"

import { CopyButton } from "@/components/opngw/copy-button"

/** Only the button, next to text of your own; `copied={false}` skips the toast. */
export default function CopyButtonButton() {
  return (
    <span className="flex items-center gap-2 text-sm">
      https://shop.example.com
      <CopyButton
        value="https://shop.example.com"
        label="Copy URL"
        copied={false}
      />
    </span>
  )
}
