"use client"

import { SeoPanel } from "@/components/opngw/seo-panel"

/** A new page: an empty, uncontrolled panel with a low score and a Product template. */
export default function SeoPanelEmpty() {
  return (
    <SeoPanel
      className="w-full max-w-3xl"
      defaultValue={{
        title: "Lamp",
        description: "",
        slug: "products/lumen-desk-lamp-with-warm-dimmable-light",
        schemaType: "Product",
        noindex: true,
      }}
      site={{ name: "Northwind shop", url: "https://shop.northwind.example" }}
    />
  )
}
