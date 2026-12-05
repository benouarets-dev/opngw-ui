import { CursorPager } from "@/components/opngw/pager"

/**
 * A list paged by an opaque cursor (no total): earlier cursors travel in the URL as a trail, so
 * "Previous" pops the last one. Server-rendered, the `href` builder lives in this file.
 */
export default function PagerCursor() {
  return (
    <div className="w-full max-w-xl">
      <CursorPager
        cursor="c2"
        trail={["c1"]}
        next="c3"
        range="Page 3 · 51–75"
        href={(cursor, trail) =>
          cursor ? `?cursor=${cursor}&trail=${trail.join(",")}` : "?"
        }
      />
    </div>
  )
}
