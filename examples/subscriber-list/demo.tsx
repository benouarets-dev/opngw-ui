"use client"

import * as React from "react"

import {
  type SubscriberFilters,
  SubscriberList,
} from "@/components/opngw/subscriber-list"
import type { Subscriber } from "@/components/opngw/newsletter-shared"
import {
  newsletterLists,
  newsletterTags,
  subscribers as initial,
} from "@/examples/newsletter"

const PAGE = 8

/**
 * Client mode: the page holds the subscribers, filters them and pages through them; the bulk
 * actions change the rows (add a tag, move to a list, delete after a confirmation) and the CSV
 * import maps the columns before it reports back.
 */
export default function SubscriberListDemo() {
  const [rows, setRows] = React.useState<Subscriber[]>(initial)
  const [filters, setFilters] = React.useState<SubscriberFilters>({
    query: "",
    status: "",
    list: "",
    tag: "",
  })
  const [page, setPage] = React.useState(1)
  const q = filters.query.trim().toLowerCase()
  const matching = rows.filter(
    (s) =>
      (!q || s.email.includes(q) || s.name?.toLowerCase().includes(q)) &&
      (!filters.status || s.status === filters.status) &&
      (!filters.list || s.lists.includes(filters.list)) &&
      (!filters.tag || s.tags.includes(filters.tag))
  )
  return (
    <SubscriberList
      className="w-full"
      subscribers={matching.slice((page - 1) * PAGE, page * PAGE)}
      total={matching.length}
      page={page}
      pageSize={PAGE}
      onPageChange={setPage}
      filters={filters}
      onFiltersChange={setFilters}
      lists={newsletterLists}
      tags={newsletterTags}
      fields={[
        { key: "company", label: "Company" },
        { key: "country", label: "Country" },
      ]}
      onTag={(ids, tag) =>
        setRows((all) =>
          all.map((s) =>
            ids.includes(s.id) && !s.tags.includes(tag)
              ? { ...s, tags: [...s.tags, tag] }
              : s
          )
        )
      }
      onMove={(ids, list) =>
        setRows((all) =>
          all.map((s) => (ids.includes(s.id) ? { ...s, lists: [list] } : s))
        )
      }
      onDelete={(ids) =>
        setRows((all) => all.filter((s) => !ids.includes(s.id)))
      }
      onImport={async () => {
        await new Promise((resolve) => setTimeout(resolve, 600))
      }}
    />
  )
}
