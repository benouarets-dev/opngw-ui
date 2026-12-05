import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { highlightCode } from "@/components/opngw/docs-highlight"
import { docsDockerfile } from "@/examples/docs"

/**
 * Highlighted on the server: an async server component awaits `highlightCode` and passes the
 * HTML, so no Shiki code reaches the browser. Lines 8–11 are highlighted by option.
 */
export default async function DocsCodeBlockServer() {
  const html = await highlightCode(docsDockerfile, {
    lang: "dockerfile",
    highlight: "8-11",
  })
  return (
    <DocsCodeBlock
      html={html}
      title="Dockerfile"
      className="w-full max-w-2xl"
    />
  )
}
