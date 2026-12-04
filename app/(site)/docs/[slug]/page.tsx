import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DocsPage } from "@/components/site/docs-page"
import { DOCS_PAGES } from "@/content/docs/pages"
import { loadContent } from "@/lib/content"

export const dynamicParams = false

export function generateStaticParams() {
  return DOCS_PAGES.filter((p) => p.slug).map((p) => ({ slug: p.slug }))
}

function find(slug: string) {
  return DOCS_PAGES.find((p) => p.slug === slug)
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/[slug]">): Promise<Metadata> {
  const page = find((await params).slug)
  return page ? { title: page.title, description: page.description } : {}
}

export default async function Page({ params }: PageProps<"/docs/[slug]">) {
  const { slug } = await params
  const page = find(slug)
  const content = page && (await loadContent("docs", slug))
  if (!page || !content) notFound()
  return (
    <DocsPage
      href={`/docs/${slug}`}
      title={page.title}
      description={page.description}
      toc={content.toc}
    >
      <content.Body />
    </DocsPage>
  )
}
