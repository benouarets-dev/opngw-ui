import { AppDiagram } from "@/components/opngw/app-diagram"

/** A new application: nothing deployed, no domains, routes or bindings yet. */
export default function AppDiagramEmpty() {
  return (
    <div className="w-full">
      <AppDiagram
        domains={[]}
        routes={[]}
        components={[]}
        bindings={[]}
        addBindingHref="#"
      />
    </div>
  )
}
