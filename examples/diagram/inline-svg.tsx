import { Diagram } from "@/components/opngw/diagram"

const box = { fill: "var(--muted)", stroke: "var(--border)" }
const text = { fill: "var(--foreground)", font: "500 13px system-ui" }

/**
 * An SVG element as children instead of a markup string, small enough to need no scrolling;
 * German labels for the enlarge button and the zoom controls.
 */
export default function DiagramInlineSvg() {
  return (
    <Diagram
      width={420}
      title="Anfrage-Weg"
      description="Vom Browser über das Gateway zur Anwendung."
      labels={{
        enlarge: "Diagramm vergrößern: {title}",
        scrollable: "{title} (scrollbar)",
        zoomIn: "Vergrößern",
        zoomOut: "Verkleinern",
        reset: "Zoom zurücksetzen",
        viewport: "Diagramm",
        hint: "Ziehen oder Pfeiltasten zum Verschieben; scrollen, zoomen oder + und − drücken, 0 setzt zurück.",
      }}
      className="w-full max-w-md"
    >
      <svg viewBox="0 0 420 80" role="img" aria-label="Browser, Gateway, App">
        {["Browser", "Gateway", "App"].map((label, i) => (
          <g key={label}>
            <rect
              x={10 + i * 140}
              y={20}
              width={110}
              height={40}
              rx={8}
              style={box}
            />
            <text x={65 + i * 140} y={45} textAnchor="middle" style={text}>
              {label}
            </text>
            {i < 2 && (
              <path
                d={`M${122 + i * 140} 40h16`}
                style={{ stroke: "var(--muted-foreground)" }}
                strokeWidth={2}
              />
            )}
          </g>
        ))}
      </svg>
    </Diagram>
  )
}
