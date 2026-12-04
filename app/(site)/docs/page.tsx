import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DocsPage } from "@/components/site/docs-page"
import { DOCS_PAGES } from "@/content/docs/pages"
import { loadContent } from "@/lib/content"

const page = DOCS_PAGES[0]

export const metadata: Metadata = {
  title: page.title,
  description: page.description,
}

export default async function IntroductionPage() {
  const content = await loadContent("docs", "introduction")
  if (!content) notFound()
  return (
    <DocsPage
      href="/docs"
      title={page.title}
      description={page.description}
      toc={content.toc}
    >
      <content.Body />
    </DocsPage>
  )
}
