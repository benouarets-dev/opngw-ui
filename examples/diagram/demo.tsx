import { Diagram } from "@/components/opngw/diagram"
import { docsDiagramSvg } from "@/examples/docs"

/**
 * A pre-rendered SVG with theme colors; the button at the top right opens it full screen with pan
 * and zoom.
 */
export default function DiagramDemo() {
  return (
    <Diagram
      svg={docsDiagramSvg}
      width={860}
      title="Deployment flow"
      description="From the CLI through the registry and the scheduler to the gateway."
      className="w-full max-w-2xl"
    />
  )
}
