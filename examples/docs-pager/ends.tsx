import { DocsPager } from "@/components/opngw/docs-pager"
import { MockLink } from "@/blocks/mock"

/**
 * The first and the last page of a guide: only "next" or only "previous", each keeping its
 * side; the second pager has German labels and a long title.
 */
export default function DocsPagerEnds() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-6">
      <DocsPager
        next={{ title: "Quickstart", href: "/guides/quickstart" }}
        linkAs={MockLink}
      />
      <DocsPager
        previous={{
          title:
            "Rollbacks, Wartungsfenster und Wiederherstellung nach Ausfällen",
          href: "/anleitungen/betrieb/rollbacks",
        }}
        labels={{
          label: "Vorherige und nächste Seite",
          previous: "Zurück",
          next: "Weiter",
        }}
        linkAs={MockLink}
      />
    </div>
  )
}
