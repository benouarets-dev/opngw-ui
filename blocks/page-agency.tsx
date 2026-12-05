"use client"

import { PageRenderer } from "@/components/opngw/page-renderer"
import { AGENCY_PAGE } from "@/examples/sections"

/**
 * An agency page built only from sections: floating navigation, split hero, logo marquee, service
 * cards, a masonry gallery of work, numbered process, a single client quote, the team, the journal,
 * contact with a map link and a big-brand footer.
 */
export default function PageAgencyBlock() {
  return <PageRenderer sections={AGENCY_PAGE} />
}
