import { AppDiagram } from "@/components/opngw/app-diagram"
import {
  ARCH_BINDINGS,
  ARCH_COMPONENTS,
  ARCH_DOMAINS,
  ARCH_RESOURCES,
  ARCH_ROUTES,
} from "@/blocks/app-data"

/**
 * Every card collapsed to its header (icon, name, key fact, state dot). The cards the reader
 * opens or closes are remembered in localStorage under `storageKey`.
 */
export default function AppDiagramCollapsed() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={ARCH_DOMAINS}
        routes={ARCH_ROUTES}
        components={ARCH_COMPONENTS}
        resources={ARCH_RESOURCES}
        bindings={ARCH_BINDINGS}
        defaultCollapsed
        storageKey="example-collapsed"
        minimap
      />
    </div>
  )
}
