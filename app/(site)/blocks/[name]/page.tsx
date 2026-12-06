import { ExternalLinkIcon } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { DocsPage } from "@/components/site/docs-page"
import { SourceBlock } from "@/components/site/source-block"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { blockDescription, blockFile, getBlocks } from "@/lib/blocks"

// Rendered on the first request and then served from OpenNext's incremental cache (README.md,
// "Deploy"): nothing is prerendered, so the worker ships no HTML. Unknown names are 404s.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<"/blocks/[name]">): Promise<Metadata> {
  const { name } = await params
  const found = getBlocks().find((b) => b.name === name)
  return found
    ? {
        title: `${found.title} block`,
        description: await blockDescription(name),
      }
    : {}
}

/** One composed page of the consoles, in an iframe with a real viewport, and its source. */
export default async function BlockPage({
  params,
}: PageProps<"/blocks/[name]">) {
  const { name } = await params
  const block = getBlocks().find((b) => b.name === name)
  if (!block) notFound()
  const description = await blockDescription(name)
  const embed = `/blocks/${name}/embed`
  return (
    <DocsPage
      href={`/blocks/${name}`}
      title={block.title}
      description={description}
      toc={[]}
    >
      <Tabs defaultValue="preview" className="gap-3">
        <div className="flex items-center justify-between gap-2">
          <TabsList variant="line" aria-label={`${block.title}: view`}>
            <TabsTrigger value="preview">Preview</TabsTrigger>
            <TabsTrigger value="code">Code</TabsTrigger>
          </TabsList>
          <Button
            variant="ghost"
            size="sm"
            nativeButton={false}
            render={<a href={embed} target="_blank" rel="noreferrer" />}
          >
            Open in a new tab
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
        </div>
        <TabsContent value="preview">
          <div className="overflow-hidden rounded-xl border bg-background">
            <iframe
              src={embed}
              title={`${block.title} preview`}
              className="h-[48rem] w-full"
            />
          </div>
        </TabsContent>
        <TabsContent value="code" className="flex flex-col gap-4">
          <SourceBlock path={blockFile(name)} />
          <SourceBlock path="blocks/mock.tsx" />
        </TabsContent>
      </Tabs>
    </DocsPage>
  )
}
