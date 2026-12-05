"use client"

import { NavigationEditor } from "@/components/opngw/navigation-editor"
import { CMS_ENTRIES, CMS_MENUS } from "@/examples/cms"

const pages = CMS_ENTRIES.filter(
  (e) => e.locale === "en" && (e.typeId === "pages" || e.typeId === "posts")
)

/**
 * The main menu with a mega menu (Product: columns of links) and a dropdown (Company). Drag the
 * grips, or focus one and use the arrow keys: up and down reorder, right nests, left moves out.
 * Hover or focus the preview to open the menus.
 */
export default function NavigationEditorDemo() {
  return (
    <NavigationEditor
      className="w-full"
      defaultMenus={CMS_MENUS}
      entries={pages.map((e) => ({
        id: e.id,
        title: e.title,
        type: e.typeId === "pages" ? "Page" : "Post",
      }))}
      entryPath={(id) => {
        const entry = pages.find((e) => e.id === id)
        return entry ? `/${entry.slug ?? ""}` : undefined
      }}
    />
  )
}
