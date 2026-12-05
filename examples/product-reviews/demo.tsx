"use client"

import * as React from "react"

import {
  ProductReviews,
  type ProductReview,
} from "@/components/opngw/product-reviews"
import { LOCALE, REVIEWS } from "@/examples/storefront"

/** Summary with a clickable histogram beside the list; Write a review opens the form. */
export default function ProductReviewsDemo() {
  const [reviews, setReviews] = React.useState<ProductReview[]>(REVIEWS)
  return (
    <ProductReviews
      className="w-full"
      reviews={reviews}
      locale={LOCALE}
      onVote={() => undefined}
      onSubmitReview={(draft) =>
        setReviews((r) => [
          {
            id: `new-${r.length}`,
            author: draft.name,
            rating: draft.rating,
            title: draft.title,
            body: draft.body,
            date: "2026-11-30",
            verified: false,
            photos: draft.photos.length
              ? draft.photos.map((f) => URL.createObjectURL(f))
              : undefined,
          },
          ...r,
        ])
      }
    />
  )
}
