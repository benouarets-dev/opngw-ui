"use client"

import * as React from "react"

import { AudienceManager } from "@/components/opngw/audience-manager"
import type {
  NewsletterList,
  NewsletterSegment,
} from "@/components/opngw/newsletter-shared"
import {
  newsletterLists,
  newsletterSegments,
  newsletterTags,
  segmentFields,
} from "@/examples/newsletter"

/**
 * Client mode: create, rename and delete lists; build segments from field and tag rules (all or
 * any) and save them. The callbacks update local state; a real page would recount on the server.
 */
export default function AudienceManagerDemo() {
  const [lists, setLists] = React.useState<NewsletterList[]>(newsletterLists)
  const [segments, setSegments] =
    React.useState<NewsletterSegment[]>(newsletterSegments)
  return (
    <AudienceManager
      className="w-full"
      lists={lists}
      segments={segments}
      fields={segmentFields}
      tags={newsletterTags}
      onCreateList={(l) =>
        setLists((all) => [
          ...all,
          {
            id: `list-${all.length + 1}`,
            name: l.name,
            description: l.description || undefined,
            public: l.public,
            count: 0,
          },
        ])
      }
      onRenameList={(id, name) =>
        setLists((all) => all.map((l) => (l.id === id ? { ...l, name } : l)))
      }
      onDeleteList={(id) => setLists((all) => all.filter((l) => l.id !== id))}
      onSaveSegment={(s) =>
        setSegments((all) =>
          s.id
            ? all.map((x) => (x.id === s.id ? { ...x, ...s, id: x.id } : x))
            : [...all, { ...s, id: `seg-${all.length + 1}`, count: 0 }]
        )
      }
      onDeleteSegment={(id) =>
        setSegments((all) => all.filter((s) => s.id !== id))
      }
    />
  )
}
