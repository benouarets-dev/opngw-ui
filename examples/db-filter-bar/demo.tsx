"use client"

import * as React from "react"

import {
  type DbQuery,
  DbFilterBar,
  EMPTY_QUERY,
  filterToObject,
  queryToSearchParams,
  queryToSql,
} from "@/components/opngw/db-filter-bar"
import { STUDIO_SCHEMA } from "@/examples/studio"

/**
 * A filter on the deployments table and what it serialises to: the plain object, the URL search
 * params and the WHERE / ORDER BY for PostgreSQL.
 */
export default function DbFilterBarDemo() {
  const table = STUDIO_SCHEMA.tables.find((t) => t.name === "deployments")!
  const [query, setQuery] = React.useState<DbQuery>({
    ...EMPTY_QUERY,
    sort: [{ column: "created_at", direction: "desc" }],
  })
  const sql = queryToSql(query, table, "postgres")
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-lg border">
      <DbFilterBar
        table={table}
        value={query}
        onChange={setQuery}
        defaultOpen
      />
      <pre className="overflow-x-auto bg-muted/30 p-3 font-mono text-xs leading-relaxed">
        {JSON.stringify(filterToObject(query.filter), null, 2)}
        {"\n\n?"}
        {queryToSearchParams(query).toString()}
        {"\n\nWHERE "}
        {sql.where || "TRUE"}
        {"\nORDER BY "}
        {sql.orderBy || "–"}
        {"\n-- params: "}
        {JSON.stringify(sql.params)}
      </pre>
    </div>
  )
}
