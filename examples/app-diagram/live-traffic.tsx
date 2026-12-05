import { AppDiagram } from "@/components/opngw/app-diagram"
import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "@/blocks/app-data"

/**
 * Live traffic: dots flow along the connections of running components (hidden when the reader
 * prefers reduced motion). The cards start collapsed so the flow stays readable.
 */
export default function AppDiagramLiveTraffic() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        defaultCollapsed
        traffic
        panel={false}
      />
    </div>
  )
}
