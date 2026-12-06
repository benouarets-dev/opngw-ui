import { CampaignList } from "@/components/opngw/campaign-list"
import Link from "@/examples/client-link"
import { campaigns } from "@/examples/newsletter"

const PAGE = 3

/**
 * Server-first: a Server Component page reads `?q=&status=&page=` from its `searchParams`, loads
 * one page and passes plain data. The filters are a GET form (`filterHref`), previous/next are
 * links (`pageHref` with `{page}`), rows link with `campaignHref`, all through Next.js `Link`.
 */
export default function CampaignListServer() {
  // What the page would read from `searchParams`.
  const filters = { query: "", status: "sent" as const }
  const page = 1
  const matching = campaigns.filter((c) => c.status === filters.status)
  return (
    <CampaignList
      className="w-full"
      campaigns={matching.slice((page - 1) * PAGE, page * PAGE)}
      total={matching.length}
      page={page}
      pageSize={PAGE}
      filters={filters}
      filterHref=""
      params={{ tab: "campaigns" }}
      pageHref="?tab=campaigns&status=sent&page={page}"
      campaignHref="/newsletter/campaigns/{id}"
      newHref="/newsletter/campaigns/new"
      linkAs={Link}
    />
  )
}
