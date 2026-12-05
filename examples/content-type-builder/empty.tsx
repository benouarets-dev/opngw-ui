"use client"

import { ContentTypeBuilder } from "@/components/opngw/content-type-builder"

/** A fresh project: one empty collection to start the model from; uncontrolled. */
export default function ContentTypeBuilderEmpty() {
  return (
    <ContentTypeBuilder
      className="w-full"
      defaultTypes={[
        {
          id: "events",
          name: "events",
          label: "Events",
          kind: "collection",
          draftAndPublish: true,
          fields: [],
        },
      ]}
    />
  )
}
