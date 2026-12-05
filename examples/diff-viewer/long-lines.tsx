import { DiffViewer } from "@/components/opngw/diff-viewer"

const before = `API_URL=https://api.example.com
FEATURE_FLAGS=checkout,search
LOG_LEVEL=info`

const after = `API_URL=https://api.eu-central-1.internal.example.com/v2/very/long/path/that/scrolls/sideways
FEATURE_FLAGS=checkout,search
LOG_LEVEL=debug`

/**
 * Long lines scroll sideways inside the diff (focus it to scroll with the arrow keys), and an
 * identical pair shows "Keine Änderungen" with German labels.
 */
export default function DiffViewerLongLines() {
  const labels = {
    noChanges: "Keine Änderungen",
    added: "hinzugefügt",
    removed: "entfernt",
    unchanged: "{n} unveränderte Zeilen",
  }
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <DiffViewer
        before={before}
        after={after}
        fileName=".env"
        labels={labels}
      />
      <DiffViewer
        before={before}
        after={before}
        fileName=".env"
        labels={labels}
      />
    </div>
  )
}
