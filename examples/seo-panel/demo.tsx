"use client"

import * as React from "react"

import { SeoPanel, type SeoValue } from "@/components/opngw/seo-panel"

/**
 * The SEO settings of a blog post: counters with a pixel estimate, the Google preview, social
 * cards, an Article JSON-LD and the checklist score update as you type.
 */
export default function SeoPanelDemo() {
  const [value, setValue] = React.useState<SeoValue>({
    title: "Image focal points, explained | Northwind",
    description:
      "How focal points keep the important part of an image in view across crops and screen sizes, with examples from our CMS.",
    slug: "journal/image-focal-points",
    focusKeyword: "focal points",
    image: "/examples/cms/cover-8.svg",
    schemaType: "Article",
  })
  return (
    <SeoPanel
      className="w-full max-w-3xl"
      value={value}
      onChange={setValue}
      site={{
        name: "Northwind",
        url: "https://northwind.example",
        logo: "https://northwind.example/logo.svg",
      }}
    />
  )
}
