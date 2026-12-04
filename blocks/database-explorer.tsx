"use client"

import { RefreshCwIcon, TerminalIcon } from "lucide-react"
import * as React from "react"

import {
  DataBrowser,
  IconLink,
  TableStructure,
} from "@/components/opngw/data-browser"
import { DatabaseExplorer } from "@/components/opngw/database-explorer"
import { SqlEditor } from "@/components/opngw/sql-editor"
import { runStatement } from "@/examples/sql-editor/actions"
import { orderColumns, orders } from "@/examples/sql-result/data"

import { BASE, MockConsole } from "./mock"

type View = { schema: string; table?: string; view: string }

/** Switches the block's view: its links stay on the page instead of navigating. */
const NavigateContext = React.createContext<(view: View) => void>(() => {})

function BlockLink({
  href,
  ...props
}: React.ComponentProps<"a"> & { href: string }) {
  const navigate = React.use(NavigateContext)
  return (
    <a
      {...props}
      href="#"
      onClick={(event) => {
        event.preventDefault()
        const next = new URLSearchParams(href.slice(1))
        navigate({
          schema: next.get("schema") ?? "public",
          table: next.get("table") ?? undefined,
          view: next.get("view") ?? "rows",
        })
      }}
    />
  )
}

const SCHEMAS = ["public", "analytics"]
const TABLES = [
  { name: "customers", kind: "table" },
  { name: "order_totals", kind: "view" },
  { name: "orders", kind: "table" },
  { name: "products", kind: "table" },
]

/**
 * A PostgreSQL database in the explorer: schemas and tables on the left, a table's rows (with
 * their types) or structure, or the SQL editor on the right. SQLite looks the same with its
 * single schema `main`. Every entry is a link; here they switch the view in place.
 */
export default function DatabaseExplorerBlock() {
  const [state, setState] = React.useState<View>({
    schema: "public",
    table: "orders",
    view: "rows",
  })
  const href = (change: Partial<View>) =>
    `?${new URLSearchParams(
      Object.entries({ ...state, ...change }).filter(
        (entry): entry is [string, string] => typeof entry[1] === "string"
      )
    )}`
  const table = TABLES.find((t) => t.name === state.table)
  const sql = state.view === "sql" || !table
  return (
    <NavigateContext value={setState}>
      <MockConsole pathname={`${BASE}/databases`} bare>
        <DatabaseExplorer
          name="shop-db"
          backHref={`${BASE}/databases`}
          linkAs={BlockLink}
          schemas={SCHEMAS.map((s) => ({
            name: s,
            href: href({ schema: s, table: undefined, view: "sql" }),
            current: s === state.schema,
          }))}
          sqlHref={href({ view: "sql" })}
          sqlActive={sql}
          tables={(state.schema === "public" ? TABLES : []).map((t) => ({
            ...t,
            href: href({ table: t.name, view: "rows" }),
            active: !sql && t.name === state.table,
          }))}
          table={
            sql
              ? undefined
              : {
                  label: `${state.schema}.${table.name}`,
                  kind: table.kind,
                  kindLabel: table.kind === "view" ? "View" : undefined,
                }
          }
          tabs={[
            {
              value: "rows",
              label: "Data",
              href: href({ view: "rows" }),
              current: state.view === "rows",
            },
            {
              value: "structure",
              label: "Structure",
              href: href({ view: "structure" }),
              current: state.view === "structure",
            },
          ]}
          actions={
            !sql && (
              <>
                <IconLink
                  href={href({ view: "sql" })}
                  label="Query in SQL"
                  linkAs={BlockLink}
                >
                  <TerminalIcon />
                </IconLink>
                <IconLink href={href({})} label="Refresh" linkAs={BlockLink}>
                  <RefreshCwIcon />
                </IconLink>
              </>
            )
          }
        >
          {sql ? (
            <SqlEditor
              key={state.table ?? ""}
              action={runStatement}
              initialSql={
                table
                  ? `SELECT * FROM "${state.schema}"."${table.name}" LIMIT 100;`
                  : ""
              }
              canWrite
              roles={[
                { value: "app", label: "Application" },
                { value: "owner", label: "Owner" },
              ]}
            />
          ) : state.view === "structure" ? (
            <TableStructure columns={orderColumns} />
          ) : (
            <DataBrowser
              result={orders}
              page={1}
              perPage={50}
              pageHref={() => href({})}
              linkAs={BlockLink}
            />
          )}
        </DatabaseExplorer>
      </MockConsole>
    </NavigateContext>
  )
}
