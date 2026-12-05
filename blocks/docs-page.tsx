"use client"

import { ArrowUpRightIcon, BookOpenIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Callout } from "@/components/opngw/callout"
import { CodeTabs } from "@/components/opngw/code-tabs"
import { Diagram } from "@/components/opngw/diagram"
import { DocsCodeBlock } from "@/components/opngw/docs-code-block"
import { DocsPager } from "@/components/opngw/docs-pager"
import { DocsSearch } from "@/components/opngw/docs-search"
import { DocsArticle, DocsShell } from "@/components/opngw/docs-shell"
import { Figure } from "@/components/opngw/figure"
import { OnThisPage } from "@/components/opngw/on-this-page"
import { DocsHeading, Prose, ProseTable } from "@/components/opngw/prose"
import { Step, Steps } from "@/components/opngw/steps"
import {
  docsAreas,
  docsConfig,
  docsCurrent,
  docsDiagramSvg,
  docsDockerfile,
  docsGo,
  docsHeadings,
  docsInstall,
  docsPython,
  docsScreenshot,
  docsSearchIndex,
  docsSections,
  docsTypeScript,
} from "@/examples/docs"

import { MockLink } from "./mock"

/**
 * A docs article in the docs shell: area tabs, search, the area's sidebar with the current page,
 * the article with steps, highlighted and tabbed code, a callout, a table, a diagram with zoom and
 * a screenshot, the pager, and "On this page" with scroll-spy on the right.
 */
export default function DocsPageBlock() {
  return (
    <DocsShell
      brand={
        <>
          <BookOpenIcon className="size-5" /> Acme docs
        </>
      }
      areas={docsAreas}
      sections={docsSections}
      current={docsCurrent}
      search={
        <DocsSearch
          index={docsSearchIndex}
          suggestions={docsSearchIndex.slice(0, 3)}
          onNavigate={() => {}}
        />
      }
      actions={
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<MockLink href="/console" />}
          className="hidden sm:inline-flex"
        >
          Console
          <ArrowUpRightIcon data-icon="inline-end" />
        </Button>
      }
      aside={
        <OnThisPage
          headings={docsHeadings}
          footer={
            <MockLink href="/edit" className="hover:text-foreground">
              Edit this page
            </MockLink>
          }
        />
      }
      linkAs={MockLink}
      footer={
        <p className="mx-auto max-w-screen-2xl px-4 py-6 text-sm text-muted-foreground md:px-6">
          © Acme. The docs are licensed under CC BY 4.0.
        </p>
      }
    >
      <DocsArticle
        eyebrow="Deploy"
        title="Deploy with Docker"
        description="Build an image from a Dockerfile, push it to the registry and roll it out with health checks."
        meta={
          <>
            <Badge variant="secondary">5 min</Badge>
            <span className="text-xs text-muted-foreground">
              Updated December 2, 2026
            </span>
          </>
        }
        footer={
          <DocsPager
            previous={{
              title: "From a repository",
              href: "/guides/deploy/git",
            }}
            next={{ title: "Workers", href: "/guides/deploy/workers" }}
            linkAs={MockLink}
          />
        }
      >
        <Prose>
          <p>
            Any application that builds into a container image can run on the
            platform. This guide takes a Node.js shop from a{" "}
            <code>Dockerfile</code> to a public URL.
          </p>
          <DocsHeading>Before you start</DocsHeading>
          <p>
            You need the CLI, signed in, and the SDK if the application talks to
            platform services.
          </p>
          <CodeTabs
            syncKey="package-manager"
            mono
            labels={{ label: "Package manager" }}
            tabs={Object.entries(docsInstall).map(([manager, command]) => ({
              value: manager,
              content: <DocsCodeBlock inTabs code={command} lang="bash" />,
            }))}
          />
          <Callout type="note">
            Docker is only needed to build locally; the platform can also build
            from the repository.
          </Callout>
          <DocsHeading>Build the image</DocsHeading>
          <Steps>
            <Step title="Write the Dockerfile">
              <p>A two-stage build keeps the image small.</p>
              <DocsCodeBlock
                code={docsDockerfile}
                lang="dockerfile"
                title="Dockerfile"
                highlight="8-11"
              />
            </Step>
            <Step title="Build and tag">
              <DocsCodeBlock
                code="docker build -t registry.example.com/shop:1.4.0 ."
                lang="bash"
              />
            </Step>
          </Steps>
          <DocsHeading>Push and deploy</DocsHeading>
          <p>Deploy the image from the SDK of your choice:</p>
          <CodeTabs
            syncKey="language"
            labels={{ label: "Language" }}
            tabs={[
              {
                value: "typescript",
                label: "TypeScript",
                content: (
                  <DocsCodeBlock inTabs code={docsTypeScript} lang="ts" />
                ),
              },
              {
                value: "go",
                label: "Go",
                content: <DocsCodeBlock inTabs code={docsGo} lang="go" />,
              },
              {
                value: "python",
                label: "Python",
                content: (
                  <DocsCodeBlock inTabs code={docsPython} lang="python" />
                ),
              },
            ]}
          />
          <Figure
            src={docsScreenshot("light")}
            srcDark={docsScreenshot("dark")}
            alt="The overview of the application shop in the console"
            caption="The application after the first deployment."
            width={800}
            height={400}
          />
          <DocsHeading>Configuration</DocsHeading>
          <p>
            The manifest next to the Dockerfile sets the port, the replicas and
            the health check. This change adds a health check and a second
            replica:
          </p>
          <DocsCodeBlock code={docsConfig} lang="yaml" title="opngw.yaml" />
          <ProseTable>
            <thead>
              <tr>
                <th>Field</th>
                <th>Default</th>
                <th>Description</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>
                  <code>port</code>
                </td>
                <td>
                  <code>8080</code>
                </td>
                <td>The port the container listens on.</td>
              </tr>
              <tr>
                <td>
                  <code>replicas</code>
                </td>
                <td>
                  <code>1</code>
                </td>
                <td>Instances behind the gateway.</td>
              </tr>
            </tbody>
          </ProseTable>
          <DocsHeading as="h3">Health checks</DocsHeading>
          <p>
            A new deployment receives traffic only once <code>/healthz</code>{" "}
            answers with a 2xx status.
          </p>
          <Callout type="warning">
            Without a health check, traffic switches as soon as the container
            starts.
          </Callout>
          <DocsHeading>How a deployment flows</DocsHeading>
          <Diagram
            svg={docsDiagramSvg}
            width={860}
            title="Deployment flow"
            description="From the CLI through the registry and the scheduler to the gateway."
          />
          <DocsHeading>Next steps</DocsHeading>
          <ul>
            <li>
              <MockLink href="/guides/domains">Add a custom domain</MockLink>
            </li>
            <li>
              <MockLink href="/guides/rollbacks">
                Roll back a deployment
              </MockLink>
            </li>
          </ul>
        </Prose>
      </DocsArticle>
    </DocsShell>
  )
}
