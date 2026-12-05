"use client"

import * as React from "react"

import type { CmsContentType } from "@/components/opngw/cms-shared"
import { ContentTypeBuilder } from "@/components/opngw/content-type-builder"
import { LocalizationManager } from "@/components/opngw/localization-manager"
import { PageHeader } from "@/components/opngw/page-header"
import { PermissionMatrix } from "@/components/opngw/permission-matrix"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import { WebhookSettings } from "@/components/opngw/webhook-settings"
import {
  CMS_DELIVERIES,
  CMS_LOCALES,
  CMS_TRANSLATIONS,
  CMS_TYPES,
  CMS_WEBHOOKS,
  fakeDelivery,
} from "@/examples/cms"
import { CmsShell } from "@/examples/cms-shell"

const ROLES = [
  {
    id: "admin",
    name: "Administrator",
    description: "Everything",
    locked: true,
  },
  { id: "editor", name: "Editor", description: "Edits and publishes content" },
  { id: "author", name: "Author", description: "Writes own drafts" },
  {
    id: "translator",
    name: "Translator",
    description: "Translates localised fields",
  },
]
const ACTIONS = ["read", "create", "update", "publish", "delete"]

/**
 * The content model and its settings: collections and singletons with typed, validated and
 * localised fields (schema JSON included), roles and permissions per collection, locales with
 * fallbacks and translation status, and webhooks for publish events.
 */
export default function CmsSchemaBlock() {
  const [types, setTypes] = React.useState<CmsContentType[]>(CMS_TYPES)
  const groups = types.map((t) => ({
    id: t.id,
    name: t.label,
    permissions: ACTIONS.map((a) => ({
      id: `${t.id}.${a}`,
      name: a[0].toUpperCase() + a.slice(1),
    })),
  }))
  const all = groups.flatMap((g) => g.permissions.map((p) => p.id))
  return (
    <CmsShell active="model">
      <PageHeader
        title="Content model"
        description="Northwind · 5 content types · 3 locales"
      />
      <UnderlineTabs defaultValue="model" className="gap-4">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="model">
            Content types
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="roles">Roles</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="locales">
            Localisation
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="webhooks">Webhooks</UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="model">
          <ContentTypeBuilder types={types} onChange={setTypes} />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="roles">
          <PermissionMatrix
            roles={ROLES}
            groups={groups}
            label="Permissions per collection"
            defaultValue={{
              admin: all,
              editor: all.filter(
                (p) => !p.endsWith(".delete") || p.startsWith("posts")
              ),
              author: all.filter(
                (p) =>
                  p.startsWith("posts") &&
                  !p.endsWith("publish") &&
                  !p.endsWith("delete")
              ),
              translator: all.filter(
                (p) => p.endsWith(".read") || p.endsWith(".update")
              ),
            }}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="locales">
          <LocalizationManager
            defaultLocales={CMS_LOCALES}
            defaultDocuments={CMS_TRANSLATIONS}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="webhooks">
          <WebhookSettings
            defaultWebhooks={CMS_WEBHOOKS}
            defaultDeliveries={CMS_DELIVERIES}
            collections={types.map((t) => ({ id: t.id, label: t.label }))}
            onTest={fakeDelivery}
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </CmsShell>
  )
}
