"use client"

import { WriteReview } from "@/components/opngw/product-reviews"

/** The review form on its own: stars, title, text, name, email, photos; submit validates. */
export default function WriteReviewExample() {
  return (
    <WriteReview
      className="w-full max-w-lg"
      onSubmit={() => new Promise((r) => setTimeout(r, 400))}
    />
  )
}
