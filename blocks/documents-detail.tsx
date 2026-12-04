"use client"

import { FilesIcon } from "lucide-react"

import type { FormState } from "@/components/opngw/action-form"
import {
  DocumentPreview,
  DocumentVersions,
  TagEditor,
} from "@/components/opngw/document-detail"
import { FolderBreadcrumb } from "@/components/opngw/file-browser"
import { ShareDialog } from "@/components/opngw/share-dialog"
import { SiteHeader } from "@/components/opngw/site-header"
import { StepTimeline } from "@/components/opngw/step-timeline"
import { done, versions } from "@/examples/use-cases"

import { MockLink } from "./mock"

async function createLink(): Promise<FormState> {
  await new Promise((r) => setTimeout(r, 400))
  return { ok: true, secret: "https://docs.example.com/s/k7Qe2v…example" }
}

/**
 * A document: its preview, the processing pipeline (checksum, preview, text, index) as a step
 * timeline, versions, tags and the share dialog with expiring links.
 */
export default function DocumentsDetailBlock() {
  return (
    <div className="min-h-svh bg-background">
      <SiteHeader
        brand={
          <>
            <FilesIcon className="size-5" /> Documents
          </>
        }
        nav={[
          { href: "/", label: "Library", current: true },
          { href: "/trash", label: "Trash" },
        ]}
        linkAs={MockLink}
      />
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8">
        <FolderBreadcrumb
          linkAs={MockLink}
          path={[
            { name: "Documents", href: "/" },
            { name: "Contracts", href: "/f/contracts" },
            { name: "Supplier agreement.pdf", href: "/d/1" },
          ]}
        />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight">
            Supplier agreement.pdf
          </h1>
          <ShareDialog
            create={createLink}
            revoke={done}
            expiries={[
              { value: "3600", label: "1 hour" },
              { value: "86400", label: "1 day" },
              { value: "604800", label: "7 days" },
            ]}
            links={[{ id: "s1", expires: "Expires in 6 days" }]}
          />
        </div>
        <div className="grid gap-8 lg:grid-cols-[1fr_20rem]">
          <DocumentPreview
            preview={{
              kind: "text",
              label: "Page 1 of 4",
              text: "SUPPLIER AGREEMENT\n\nThis agreement is made between Acme Example Ltd. and Northwind Goods for the supply of stoneware and textiles. Deliveries are made monthly; invoices are due within 30 days.\n\n1. Scope\nThe supplier delivers the goods listed in annex A…",
            }}
          />
          <aside className="flex flex-col gap-6">
            <section className="flex flex-col gap-3">
              <h2 className="text-xs font-medium text-muted-foreground">
                Processing
              </h2>
              <StepTimeline
                label="Processing"
                steps={[
                  {
                    id: "checksum",
                    title: "Checksum",
                    state: "done",
                    detail: "sha256 9f2c…e01a",
                  },
                  {
                    id: "preview",
                    title: "Preview",
                    state: "done",
                    detail: "First page as text",
                  },
                  {
                    id: "text",
                    title: "Text extracted",
                    state: "done",
                    detail: "4 pages, 1,284 words",
                  },
                  { id: "index", title: "Indexed for search", state: "done" },
                ]}
              />
            </section>
            <DocumentVersions versions={versions} />
            <TagEditor tags={["contract", "acme"]} save={done} />
          </aside>
        </div>
      </main>
    </div>
  )
}
