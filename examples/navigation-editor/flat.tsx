"use client"

import { NavigationEditor } from "@/components/opngw/navigation-editor"

/** A flat footer menu (`maxDepth` 0): items can only be reordered, not nested. */
export default function NavigationEditorFlat() {
  return (
    <NavigationEditor
      className="w-full"
      maxDepth={0}
      defaultMenus={[
        {
          id: "legal",
          name: "Legal",
          items: [
            {
              id: "a",
              label: "Imprint",
              kind: "url",
              url: "https://northwind.example/imprint",
            },
            {
              id: "b",
              label: "Privacy",
              kind: "url",
              url: "https://northwind.example/privacy",
            },
            {
              id: "c",
              label: "Terms",
              kind: "url",
              url: "https://northwind.example/terms",
            },
            { id: "d", label: "Cookies", kind: "anchor", anchor: "cookies" },
          ],
        },
      ]}
    />
  )
}
