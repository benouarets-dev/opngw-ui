"use client"

import { ProductReviews } from "@/components/opngw/product-reviews"
import { LOCALE, REVIEWS } from "@/examples/storefront"

/** The stacked layout, three reviews per page, without the write form. */
export default function StackedReviews() {
  return (
    <ProductReviews
      className="w-full max-w-xl"
      layout="stacked"
      pageSize={3}
      reviews={REVIEWS.slice(0, 8)}
      locale={LOCALE}
    />
  )
}
