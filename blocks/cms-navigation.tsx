"use client"

import { NavigationEditor } from "@/components/opngw/navigation-editor"
import { PageHeader } from "@/components/opngw/page-header"
import { RedirectsManager } from "@/components/opngw/redirects-manager"
import { SiteTree } from "@/components/opngw/site-tree"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  CMS_BROKEN_LINKS,
  CMS_ENTRIES,
  CMS_MENUS,
  CMS_REDIRECTS,
  CMS_SITE_TREE,
} from "@/examples/cms"
import { CmsShell } from "@/examples/cms-shell"

const linkable = CMS_ENTRIES.filter(
  (e) => e.locale === "en" && (e.typeId === "pages" || e.typeId === "posts")
)

/**
 * Site structure: menus with a mega menu (drag or keyboard), the page tree with status and quick
 * actions, and redirects with a URL tester, CSV import and the broken-link report.
 */
export default function CmsNavigationBlock() {
  return (
    <CmsShell active="navigation">
      <PageHeader
        title="Navigation & redirects"
        description="northwind.example"
      />
      <UnderlineTabs defaultValue="menus" className="gap-4">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="menus">Menus</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="pages">Page tree</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="redirects">
            Redirects
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="menus">
          <NavigationEditor
            defaultMenus={CMS_MENUS}
            entries={linkable.map((e) => ({
              id: e.id,
              title: e.title,
              type: e.typeId === "pages" ? "Page" : "Post",
            }))}
            entryPath={(id) => {
              const e = linkable.find((x) => x.id === id)
              return e ? `/${e.slug ?? ""}` : undefined
            }}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="pages">
          <SiteTree defaultPages={CMS_SITE_TREE} className="max-w-3xl" />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="redirects">
          <RedirectsManager
            defaultRules={CMS_REDIRECTS}
            brokenLinks={CMS_BROKEN_LINKS}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </CmsShell>
  )
}
