"use client"

import * as React from "react"

import type { CmsMedia } from "@/components/opngw/cms-shared"
import { MediaPickerDialog } from "@/components/opngw/media-library"
import { Button } from "@/components/ui/button"
import { CMS_FOLDERS, CMS_MEDIA, simulateUpload } from "@/examples/cms"

/** The picker dialog of a gallery field: choose several images, then confirm. */
export default function MediaLibraryPicker() {
  const [media, setMedia] = React.useState<CmsMedia[]>(CMS_MEDIA)
  const [open, setOpen] = React.useState(false)
  const [chosen, setChosen] = React.useState<string[]>(["m-cover-2"])
  return (
    <div className="flex flex-col items-start gap-3">
      <Button onClick={() => setOpen(true)}>Choose images…</Button>
      <ul className="flex flex-wrap gap-2">
        {chosen.map((id) => {
          const m = media.find((x) => x.id === id)
          return m ? (
            <li key={id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={m.url}
                alt={m.alt ?? m.name}
                className="size-20 rounded-md border object-cover"
              />
            </li>
          ) : null
        })}
      </ul>
      <MediaPickerDialog
        open={open}
        onOpenChange={setOpen}
        media={media}
        folders={CMS_FOLDERS}
        multiple
        accept="image/*"
        defaultSelected={chosen}
        onConfirm={setChosen}
        onUpload={(file, options) =>
          simulateUpload(file, options).then((item) =>
            setMedia((list) => [item, ...list])
          )
        }
      />
    </div>
  )
}
