"use client"

import { PageRenderer } from "@/components/opngw/page-renderer"
import { PRODUCT_PAGE } from "@/examples/sections"

/**
 * A product launch page built only from sections: launch banner, video hero, spec figures, feature
 * tabs, a comparison table, gallery, review carousel, pre-order pricing, app badges, FAQ, a
 * newsletter sign-up and a simple footer.
 */
export default function PageProductBlock() {
  return <PageRenderer sections={PRODUCT_PAGE} />
}
