import { AppDiagram } from "@/components/opngw/app-diagram"
import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "@/blocks/app-data"

/**
 * A shop with two routes, the gateway, three components and their PostgreSQL database, bucket,
 * queue, KV namespace and an external API. Hover or focus a node to light its path from the
 * route to the data; collapse cards, search, pan and zoom.
 */
export default function AppDiagramDemo() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        addBindingHref="#"
      />
    </div>
  )
}
