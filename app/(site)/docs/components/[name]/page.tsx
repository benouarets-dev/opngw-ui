import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"

import { ComponentPreview } from "@/components/site/component-preview"
import { DocsPage } from "@/components/site/docs-page"
import { Heading } from "@/components/site/heading"
import { CodeBlock } from "@/components/site/code-block"
import { InstallTabs } from "@/components/site/install-tabs"
import { PropsTable } from "@/components/site/props-table"
import { SourceBlock } from "@/components/site/source-block"
import { Badge } from "@/components/ui/badge"
import { loadContent } from "@/lib/content"
import { exampleDoc, listExamples } from "@/lib/examples"
import {
  needsViewport,
  getItem,
  installCommands,
  targetName,
} from "@/lib/registry"
import { siteData } from "@/lib/site-data"
import type { TocEntry } from "@/lib/toc"

// Rendered on the first request and then served from OpenNext's incremental cache (README.md,
// "Deploy"): nothing is prerendered, so the worker ships no HTML. Unknown names are 404s.
export const dynamic = "force-static"

export function generateStaticParams() {
  return []
}

export async function generateMetadata({
  params,
}: PageProps<"/docs/components/[name]">): Promise<Metadata> {
  const item = getItem((await params).name)
  return item ? { title: item.title, description: item.description } : {}
}

/** One registry item: preview and source, install command, then the MDX body of content/components. */
export default async function ComponentPage({
  params,
}: PageProps<"/docs/components/[name]">) {
  const { name } = await params
  const item = getItem(name)
  if (!item) notFound()
  const [content, examples] = await Promise.all([
    loadContent("components", name),
    listExamples(name),
  ])
  const main = item.files[0]
  // Blocks and the shell need a real viewport: their previews are iframes of /view.
  const block = needsViewport(item)
  const docs = item.files.flatMap((f) => siteData.docs[f.path] ?? [])
  // The import of the main file; further files are its parts.
  const usage = item.files
    .slice(0, 1)
    .map((f) => ({ f, names: siteData.exports[f.path] ?? [] }))
    .filter(({ names }) => names.length > 0)
    .map(
      ({ f, names }) =>
        `import { ${names.join(", ")} } from "@/${targetName(f).replace(/\.tsx$/, "")}"`
    )
    .join("\n")
  // Without an MDX page every example is shown, so a new item is documented from its files.
  const generated = content
    ? []
    : await Promise.all(
        examples
          .filter((e) => e !== "demo")
          .map(async (e) => ({
            name: e,
            ...(await exampleDoc(`${name}/${e}`)),
          }))
      )
  const toc: TocEntry[] = [
    { id: "installation", title: "Installation", depth: 2 },
    ...(content
      ? content.toc
      : [
          { id: "usage", title: "Usage", depth: 2 as const },
          ...(generated.length
            ? [
                { id: "examples", title: "Examples", depth: 2 as const },
                ...generated.map((e) => ({
                  id: `example-${e.name}`,
                  title: e.title,
                  depth: 3 as const,
                })),
              ]
            : []),
        ]),
    ...(docs.length
      ? [{ id: "api-reference", title: "API reference", depth: 2 as const }]
      : []),
  ]
  const deps = [
    ...(item.registryDependencies ?? []).map((d) => ({
      name: d,
      href: `https://ui.shadcn.com/docs/components/${d}`,
    })),
    ...(item.dependencies ?? []).map((d) => ({
      name: d,
      href: `https://www.npmjs.com/package/${d}`,
    })),
  ]
  return (
    <DocsPage
      href={`/docs/components/${name}`}
      title={item.title}
      description={item.description}
      toc={toc}
      badges={
        deps.length > 0 && (
          <ul aria-label="Dependencies" className="flex flex-wrap gap-1.5">
            {deps.map((d) => (
              <li key={d.name}>
                <Badge
                  variant="secondary"
                  className="font-mono font-normal"
                  render={<a href={d.href} target="_blank" rel="noreferrer" />}
                >
                  {d.name}
                </Badge>
              </li>
            ))}
          </ul>
        )
      }
    >
      {examples.includes("demo") ? (
        <ComponentPreview
          name={`${name}/demo`}
          file={main.path}
          codeTitle={targetName(main)}
          title={item.title}
          iframe={block}
        />
      ) : (
        <SourceBlock path={main.path} title={targetName(main)} />
      )}
      <Heading as="h2" id="installation">
        Installation
      </Heading>
      <InstallTabs commands={installCommands(name)} />
      <p className="leading-7 text-foreground/90">
        This adds{" "}
        {item.files.map((f, i) => (
          <span key={f.path}>
            {i > 0 && ", "}
            <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
              {targetName(f)}
            </code>
          </span>
        ))}{" "}
        and the shadcn components and packages it needs. The registry has to be
        set up in{" "}
        <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">
          components.json
        </code>{" "}
        first, see{" "}
        <Link
          href="/docs/installation"
          className="font-medium underline underline-offset-4"
        >
          Installation
        </Link>
        . Don&apos;t edit the installed file by hand: change it in the registry
        and install again.
      </p>
      {content ? (
        <content.Body />
      ) : (
        <>
          <Heading as="h2" id="usage">
            Usage
          </Heading>
          <CodeBlock code={usage} />
          {generated.length > 0 && (
            <>
              <Heading as="h2" id="examples">
                Examples
              </Heading>
              {generated.map((example) => (
                <section key={example.name} className="flex flex-col gap-3">
                  <Heading as="h3" id={`example-${example.name}`}>
                    {example.title}
                  </Heading>
                  {example.description && (
                    <p className="leading-7 text-foreground/90">
                      {example.description}
                    </p>
                  )}
                  <ComponentPreview
                    name={`${name}/${example.name}`}
                    title={example.title}
                  />
                </section>
              ))}
            </>
          )}
        </>
      )}
      {docs.length > 0 && (
        <>
          <Heading as="h2" id="api-reference">
            API reference
          </Heading>
          {docs.map((doc) => (
            <PropsTable key={doc.name} doc={doc} heading={docs.length > 1} />
          ))}
        </>
      )}
    </DocsPage>
  )
}
