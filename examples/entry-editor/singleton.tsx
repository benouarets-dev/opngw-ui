"use client"

import { EntryEditor } from "@/components/opngw/entry-editor"
import { CMS_MEDIA, CMS_NOW, CMS_PEOPLE, CMS_TYPES } from "@/examples/cms"

/** The site settings singleton: a colour, a logo and a repeater of social links. */
export default function EntryEditorSingleton() {
  return (
    <EntryEditor
      className="w-full"
      type={CMS_TYPES[4]}
      now={() => CMS_NOW}
      context={{ media: CMS_MEDIA }}
      entry={{
        id: "settings-en",
        typeId: "settings",
        locale: "en",
        status: "published",
        title: "Northwind",
        author: CMS_PEOPLE[0],
        updatedAt: "2026-11-30T09:00:00Z",
        data: {
          siteName: "Northwind",
          brandColor: "#4f46e5",
          logo: "m-logo-1",
          social: [
            { network: "Mastodon", url: "https://social.example/@northwind" },
            { network: "GitHub", url: "https://git.example/northwind" },
          ],
        },
      }}
    />
  )
}
