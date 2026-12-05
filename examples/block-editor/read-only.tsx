"use client"

import { BlockEditor } from "@/components/opngw/block-editor"

import { LAUNCH_PAGE, LAUNCH_PAGE_META } from "./content"

/** `readOnly`: the same page for readers, without handles, menus or placeholders. Toggles still open. */
export default function BlockEditorReadOnly() {
  return (
    <BlockEditor
      readOnly
      defaultValue={LAUNCH_PAGE}
      defaultPage={{ ...LAUNCH_PAGE_META, cover: "gradient:ocean" }}
      className="w-full overflow-hidden rounded-xl border"
    />
  )
}
