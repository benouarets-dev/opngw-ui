import { ArrowDownAZIcon, ClockIcon } from "lucide-react"

import { FilterMenu } from "@/components/opngw/filter-menu"

/** Nothing set yet (no dot), sort options with icons and a translated button name. */
export default function FilterMenuInactive() {
  return (
    <FilterMenu
      label="Filtern und sortieren"
      groups={[
        {
          label: "Sortieren nach",
          items: [
            {
              label: "Name",
              href: "?",
              checked: true,
              icon: <ArrowDownAZIcon />,
            },
            {
              label: "Zuletzt geändert",
              href: "?sort=updated",
              icon: <ClockIcon />,
            },
          ],
        },
      ]}
    />
  )
}
