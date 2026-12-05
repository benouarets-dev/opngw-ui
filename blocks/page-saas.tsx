"use client"

import { PageRenderer } from "@/components/opngw/page-renderer"
import { SAAS_PAGE } from "@/examples/sections"

/**
 * A SaaS landing page built only from sections: announcement bar, mega-menu navigation, gradient
 * hero with logos, bento features, steps, alternating features, inverted stats, a wall of love,
 * pricing with a comparison table, FAQ, a gradient call to action and a footer.
 */
export default function PageSaasBlock() {
  return <PageRenderer sections={SAAS_PAGE} />
}
