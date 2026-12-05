import { AppDiagram } from "@/components/opngw/app-diagram"
import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "@/blocks/app-data"

/**
 * In a narrow container (a phone, a side column) the diagram becomes a stacked list of the same
 * collapsible cards, each with its connections listed underneath.
 */
export default function AppDiagramNarrow() {
  return (
    <div className="w-full max-w-sm">
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        defaultCollapsed
        panel={false}
      />
    </div>
  )
}
