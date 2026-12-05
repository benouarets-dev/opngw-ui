import { AppDiagram } from "@/components/opngw/app-diagram"
import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "@/blocks/app-data"

/**
 * Focus mode: the API is focused, so everything off its paths is dimmed. Focus another node with
 * its crosshair button; Escape or a click on the background clears the focus.
 */
export default function AppDiagramFocus() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        defaultFocus="component:api"
        defaultCollapsed={["resource:orders", "component:web"]}
        panel={false}
      />
    </div>
  )
}
