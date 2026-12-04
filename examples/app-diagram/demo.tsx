import { AppDiagram } from "@/components/opngw/app-diagram"
import { BINDINGS, COMPONENTS, DOMAINS, ROUTES } from "@/blocks/app-data"

export default function AppDiagramDemo() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={DOMAINS}
        routes={ROUTES}
        components={COMPONENTS}
        bindings={BINDINGS}
        addBindingHref="#"
      />
    </div>
  )
}
