"use client"

import { TagInput } from "@/components/opngw/tag-input"

/** Domains only; paste a comma-separated list to add several. */
export default function TagInputDemo() {
  return (
    <TagInput
      label="Domains"
      placeholder="Add a domain"
      defaultValue={["shop.example.com", "www.example.com"]}
      suggestions={["api.example.com", "status.example.com"]}
      validate={(value) =>
        /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(value)
          ? undefined
          : `${value} is not a domain name`
      }
      className="w-full max-w-md"
    />
  )
}
