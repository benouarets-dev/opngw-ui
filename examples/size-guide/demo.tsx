"use client"

import { SizeGuide } from "@/components/opngw/size-guide"
import { MEASURE_TIPS, SIZE_CHART } from "@/examples/storefront"

/** The "Size guide" link opens the chart (cm or in), measuring tips and a size finder. */
export default function SizeGuideDemo() {
  return <SizeGuide chart={SIZE_CHART} tips={MEASURE_TIPS} highlight="M" />
}
