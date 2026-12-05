"use client"

import { SizeGuideContent } from "@/components/opngw/size-guide"
import { MEASURE_TIPS, SIZE_CHART } from "@/examples/storefront"

/** The guide inline on a page, in inches by default. */
export default function InlineSizeGuide() {
  return (
    <SizeGuideContent
      className="w-full max-w-xl"
      chart={SIZE_CHART}
      tips={MEASURE_TIPS}
      defaultUnit="in"
    />
  )
}
