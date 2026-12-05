"use client"

import { ArrowRightIcon, BookOpenIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { CodeTabs } from "@/components/opngw/code-tabs"
import { DocsAreaCards } from "@/components/opngw/docs-area-cards"
import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { DocsSearch } from "@/components/opngw/docs-search"
import { DocsShell } from "@/components/opngw/docs-shell"
import {
  docsAreaCards,
  docsAreas,
  docsInstall,
  docsSearchIndex,
} from "@/examples/docs"

import { MockLink } from "./mock"

/**
 * The landing page of a docs site: the shell without a sidebar, a hero with the quickstart and
 * the install command, the areas as cards and popular pages.
 */
export default function DocsHomeBlock() {
  return (
    <DocsShell
      brand={
        <>
          <BookOpenIcon className="size-5" /> Acme docs
        </>
      }
      areas={docsAreas}
      search={
        <DocsSearch
          index={docsSearchIndex}
          suggestions={docsSearchIndex.slice(0, 3)}
          onNavigate={() => {}}
        />
      }
      linkAs={MockLink}
      footer={
        <p className="mx-auto max-w-screen-2xl px-4 py-6 text-sm text-muted-foreground md:px-6">
          © Acme. The docs are licensed under CC BY 4.0.
        </p>
      }
      className="[&_main]:max-w-5xl"
    >
      <div className="flex flex-col gap-12">
        <section className="grid items-center gap-8 lg:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h1 className="text-4xl font-semibold tracking-tight text-balance">
              Ship applications on your own servers
            </h1>
            <p className="text-lg text-pretty text-muted-foreground">
              Guides, references and examples for deploying, operating and
              scaling with Acme.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button
                nativeButton={false}
                render={<MockLink href="/guides/quickstart" />}
              >
                Quickstart
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
              <Button
                variant="outline"
                nativeButton={false}
                render={<MockLink href="/guides/concepts" />}
              >
                Concepts
              </Button>
            </div>
          </div>
          <CodeTabs
            syncKey="package-manager"
            mono
            labels={{ label: "Package manager" }}
            tabs={Object.entries(docsInstall).map(([manager, command]) => ({
              value: manager,
              content: <DocsCodeBlock inTabs code={command} lang="bash" />,
            }))}
          />
        </section>
        <section
          aria-labelledby="docs-home-areas"
          className="flex flex-col gap-4"
        >
          <h2
            id="docs-home-areas"
            className="text-xl font-semibold tracking-tight"
          >
            Browse the docs
          </h2>
          <DocsAreaCards areas={docsAreaCards} linkAs={MockLink} />
        </section>
        <section
          aria-labelledby="docs-home-popular"
          className="flex flex-col gap-4"
        >
          <h2
            id="docs-home-popular"
            className="text-xl font-semibold tracking-tight"
          >
            Popular pages
          </h2>
          <ul className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {docsSearchIndex
              .filter((entry) => !entry.heading)
              .slice(0, 6)
              .map((entry) => (
                <li key={entry.href} className="flex flex-col">
                  <MockLink
                    href={entry.href}
                    className="font-medium underline-offset-4 hover:underline"
                  >
                    {entry.title}
                  </MockLink>
                  <span className="text-sm text-muted-foreground">
                    {entry.description}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      </div>
    </DocsShell>
  )
}
