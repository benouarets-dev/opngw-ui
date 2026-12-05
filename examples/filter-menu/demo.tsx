import { FilterMenu } from "@/components/opngw/filter-menu"

/** A filter and a sort group; a filter is set, so the button shows a dot. */
export default function FilterMenuDemo() {
  return (
    <FilterMenu
      active
      groups={[
        {
          label: "Filter by",
          items: [
            { label: "All", href: "?" },
            { label: "Live", href: "?status=live", checked: true },
            { label: "Failed", href: "?status=failed" },
          ],
        },
        {
          label: "Sort by",
          items: [
            { label: "Name", href: "?status=live", checked: true },
            { label: "Newest", href: "?status=live&sort=newest" },
          ],
        },
      ]}
    />
  )
}
