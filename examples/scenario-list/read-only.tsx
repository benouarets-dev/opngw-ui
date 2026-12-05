import { ScenarioList } from "@/components/opngw/scenario-list"

import { HUB_ITEMS } from "../security"

/**
 * For a viewer without write access, on the server: without `onToggle` and `onUpdate` the
 * switches are disabled and no update buttons show; the kind tabs still filter.
 */
export default function ScenarioListReadOnly() {
  return <ScenarioList className="w-full" items={HUB_ITEMS} />
}
