import { OnThisPage } from "@/components/opngw/on-this-page"
import { docsHeadings } from "@/examples/docs"

/**
 * The headings of an article with an h3 indented and a footer link. On a page the heading being
 * read is highlighted as you scroll (see the Docs: article block).
 */
export default function OnThisPageDemo() {
  return (
    <OnThisPage
      headings={docsHeadings}
      className="w-56"
      footer={
        <a href="#" className="hover:text-foreground">
          Edit this page on GitHub
        </a>
      }
    />
  )
}
