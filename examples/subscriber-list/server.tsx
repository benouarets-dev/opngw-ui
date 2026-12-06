import Link from "@/examples/client-link"

import { SubscriberList } from "@/components/opngw/subscriber-list"
import {
  newsletterLists,
  newsletterTags,
  subscribers,
} from "@/examples/newsletter"
import {
  bulkSubscribers,
  importSubscribers,
} from "@/examples/newsletter-actions-audience"

const PAGE = 10

/**
 * Server-first: a Server Component page reads `?q=&status=&list=&tag=&page=` from its
 * `searchParams`, loads one page and passes plain data. The filters are a GET form
 * (`filterHref`), previous/next are links (`pageHref` with `{page}`), the bulk actions and the
 * CSV import are Server Actions (they receive `ids`, `tag`, `list`, or `file`, `mapping` and
 * `list`), and the export links to a CSV route that keeps the filters.
 */
export default function SubscriberListServer() {
  // What the page would read from `searchParams`.
  const filters = { query: "", status: "confirmed", list: "", tag: "" } as const
  const page = 1
  const matching = subscribers.filter((s) => s.status === filters.status)
  return (
    <SubscriberList
      className="w-full"
      subscribers={matching.slice((page - 1) * PAGE, page * PAGE)}
      total={matching.length}
      page={page}
      pageSize={PAGE}
      filters={filters}
      filterHref=""
      params={{ tab: "subscribers" }}
      pageHref="?tab=subscribers&status=confirmed&page={page}"
      linkAs={Link}
      lists={newsletterLists}
      tags={newsletterTags}
      fields={[
        { key: "company", label: "Company" },
        { key: "country", label: "Country" },
      ]}
      exportHref="data:text/csv;charset=utf-8,email%2Cname%2Cstatus%0A"
      tagAction={bulkSubscribers}
      moveAction={bulkSubscribers}
      deleteAction={bulkSubscribers}
      importAction={importSubscribers}
    />
  )
}
