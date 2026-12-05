"use client"

import * as React from "react"

import type { CmsEntry } from "@/components/opngw/cms-shared"
import { ContentCalendar } from "@/components/opngw/content-calendar"
import { EntryEditor } from "@/components/opngw/entry-editor"
import { applyBulk, EntryList } from "@/components/opngw/entry-list"
import { PageHeader } from "@/components/opngw/page-header"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { Button } from "@/components/ui/button"
import {
  CMS_CALENDAR,
  CMS_ENTRIES,
  CMS_FOLDERS,
  CMS_LOCALES,
  CMS_MEDIA,
  CMS_NOW,
  CMS_RELATIONS,
  CMS_TYPES,
  cmsVersions,
  fakeSave,
} from "@/examples/cms"
import { CmsShell } from "@/examples/cms-shell"

const COLLECTIONS = CMS_TYPES.filter((t) => t.kind === "collection")

/**
 * The entries of a headless CMS: pick a collection, switch locale, filter, use saved views and
 * bulk actions in the table or the card grid, open an entry in the editor, or reschedule publishes
 * on the content calendar.
 */
export default function CmsCollectionsBlock() {
  const [entries, setEntries] = React.useState<CmsEntry[]>(CMS_ENTRIES)
  const [typeId, setTypeId] = React.useState("posts")
  const [locale, setLocale] = React.useState("en")
  const [open, setOpen] = React.useState<string | null>(null)
  const [calendar, setCalendar] = React.useState(CMS_CALENDAR)
  const type = COLLECTIONS.find((t) => t.id === typeId)!
  const entry = entries.find((e) => e.id === open)
  return (
    <CmsShell
      active="entries"
      collections={COLLECTIONS.map((t) => ({
        id: t.id,
        label: t.label,
        count: entries.filter((e) => e.typeId === t.id && e.locale === "en")
          .length,
      }))}
      activeCollection={typeId}
      onCollection={(id) => {
        setTypeId(id)
        setOpen(null)
      }}
    >
      {entry ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            className="self-start"
            onClick={() => setOpen(null)}
          >
            ← {type.label}
          </Button>
          <EntryEditor
            key={entry.id}
            type={type}
            entry={entry}
            versions={cmsVersions(entry)}
            locales={CMS_LOCALES.slice(0, 2)}
            onLocaleChange={(l) => {
              const other = entry.translations?.[l]
              if (other && entries.some((e) => e.id === other)) setOpen(other)
            }}
            now={() => CMS_NOW}
            onAutosave={fakeSave}
            context={{
              media: CMS_MEDIA,
              folders: CMS_FOLDERS,
              relations: CMS_RELATIONS,
            }}
            onPublish={(next) =>
              setEntries((l) => l.map((e) => (e.id === next.id ? next : e)))
            }
            onSchedule={(next) =>
              setEntries((l) => l.map((e) => (e.id === next.id ? next : e)))
            }
            onUnpublish={(next) =>
              setEntries((l) => l.map((e) => (e.id === next.id ? next : e)))
            }
          />
        </>
      ) : (
        <>
          <PageHeader
            title={type.label}
            description={type.description ?? `${type.fields.length} fields`}
          />
          <UnderlineTabs defaultValue="list" className="gap-4">
            <UnderlineTabsList>
              <UnderlineTabsTrigger value="list">Entries</UnderlineTabsTrigger>
              <UnderlineTabsTrigger value="calendar">
                Calendar
              </UnderlineTabsTrigger>
            </UnderlineTabsList>
            <UnderlineTabsContent value="list">
              <EntryList
                key={type.id}
                type={type}
                entries={entries.filter((e) => e.typeId === type.id)}
                locales={CMS_LOCALES.slice(0, 2)}
                locale={locale}
                onLocaleChange={setLocale}
                defaultLayout={type.id === "products" ? "grid" : "table"}
                defaultViews={[
                  { id: "drafts", name: "Drafts", status: "draft" },
                  { id: "scheduled", name: "Scheduled", status: "scheduled" },
                  {
                    id: "missing",
                    name: "Needs translation",
                    untranslated: true,
                  },
                ]}
                onOpen={(e) => setOpen(e.id)}
                onCreate={() =>
                  setOpen(entries.find((e) => e.typeId === type.id)?.id ?? null)
                }
                onBulk={(action, ids) =>
                  setEntries((l) => applyBulk(l, action, ids, CMS_NOW))
                }
              />
            </UnderlineTabsContent>
            <UnderlineTabsContent value="calendar">
              <ContentCalendar
                items={calendar}
                today={CMS_NOW.slice(0, 10)}
                onOpen={(item) => setOpen(item.id)}
                onReschedule={(id, at) =>
                  setCalendar((l) =>
                    l.map((i) =>
                      i.id === id ? { ...i, at, status: "scheduled" } : i
                    )
                  )
                }
              />
            </UnderlineTabsContent>
          </UnderlineTabs>
        </>
      )}
    </CmsShell>
  )
}
