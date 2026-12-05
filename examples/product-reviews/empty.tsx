"use client"

import { ProductReviews } from "@/components/opngw/product-reviews"

/** A product without reviews yet. */
export default function NoReviews() {
  return (
    <ProductReviews
      className="w-full"
      reviews={[]}
      onSubmitReview={() => undefined}
    />
  )
}
