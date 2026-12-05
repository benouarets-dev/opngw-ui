"use client"

import { Rating } from "@/components/opngw/rating"

/** Click, hover or use the arrow keys; choosing the same star again clears. */
export default function RatingDemo() {
  return (
    <div className="flex flex-col gap-3">
      <Rating aria-label="Your rating" defaultValue={3} />
      <Rating
        aria-label="Average rating"
        readOnly
        defaultValue={4.4}
        size="sm"
      />
    </div>
  )
}
