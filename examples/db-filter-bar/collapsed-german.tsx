"use client"

import * as React from "react"

import {
  type DbQuery,
  DbFilterBar,
  EMPTY_QUERY,
} from "@/components/opngw/db-filter-bar"
import { Button } from "@/components/ui/button"
import { STUDIO_SCHEMA } from "@/examples/studio"

/**
 * The bar closed, as above a grid, with German labels and an extra action on the right; the
 * editor opens from "Filter".
 */
export default function DbFilterBarCollapsedGerman() {
  const table = STUDIO_SCHEMA.tables.find((t) => t.name === "users")!
  const [query, setQuery] = React.useState<DbQuery>(EMPTY_QUERY)
  return (
    <div className="flex w-full flex-col overflow-hidden rounded-lg border">
      <DbFilterBar
        table={table}
        value={query}
        onChange={setQuery}
        actions={
          <Button variant="outline" size="sm">
            Exportieren
          </Button>
        }
        labels={{
          filter: "Filter",
          sort: "Sortierung",
          addSort: "Sortierung hinzufügen",
          addFilter: "Filter hinzufügen",
          addGroup: "Gruppe hinzufügen",
          apply: "Anwenden",
          clear: "Leeren",
          where: "wo",
          and: "und",
          or: "oder",
          column: "Spalte",
          operator: "Operator",
          value: "Wert",
          remove: "Entfernen",
          toggleDirection: "Richtung von {column} ändern",
          removeSort: "Sortierung nach {column} entfernen",
          empty:
            "Keine Filter. Fügen Sie einen hinzu, um die Zeilen einzugrenzen.",
          operators: {
            contains: "enthält",
            not_contains: "enthält nicht",
            starts_with: "beginnt mit",
            ends_with: "endet mit",
            in: "in",
            not_in: "nicht in",
            is_null: "ist NULL",
            is_not_null: "ist nicht NULL",
          },
        }}
      />
      <p className="p-3 text-xs text-muted-foreground">
        {query.filter.items.length} Filter, {query.sort.length} Sortierungen
      </p>
    </div>
  )
}
