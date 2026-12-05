import { DiffViewer } from "@/components/opngw/diff-viewer"
import { manifestAfter, manifestBefore } from "@/examples/gaps"

/** A manifest change with two context lines around each hunk. */
export default function DiffViewerDemo() {
  return (
    <DiffViewer
      before={manifestBefore}
      after={manifestAfter}
      fileName="opngw.yaml"
      context={2}
      className="w-full max-w-2xl"
    />
  )
}
