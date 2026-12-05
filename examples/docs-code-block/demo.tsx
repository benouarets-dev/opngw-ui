import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { docsConfig } from "@/examples/docs"

/**
 * Highlighted in the browser: a file name, the copy button, a highlighted line and diff marks from
 * `[!code …]` comments (removed lines are not copied).
 */
export default function DocsCodeBlockDemo() {
  return (
    <DocsCodeBlock
      code={docsConfig}
      lang="yaml"
      title="opngw.yaml"
      className="w-full max-w-2xl"
    />
  )
}
