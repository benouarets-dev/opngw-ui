import { ExternalLinkIcon } from "lucide-react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { CodeBlock } from "@/components/site/code-block"
import { DocsPage } from "@/components/site/docs-page"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { blockDescription, blockFile, getBlocks } from "@/lib/blocks"
import { readSource } from "@/lib/registry"

export const dynamicParams = false

export function generateStaticParams() {
  return getBlocks().map((block) => ({ name: block.name }))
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
  const [description, code, mock] = await Promise.all([
    blockDescription(name),
    readSource(blockFile(name)),
    readSource("blocks/mock.tsx"),
  ])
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
          <CodeBlock code={code} title={blockFile(name)} />
          <CodeBlock code={mock} title="blocks/mock.tsx" />
        </TabsContent>
      </Tabs>
    </DocsPage>
  )
}
