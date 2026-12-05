"use client"

import * as React from "react"

import { BlocklistManager } from "@/components/opngw/blocklist-manager"
import { BouncerList } from "@/components/opngw/bouncer-list"
import { HubCollections } from "@/components/opngw/hub-collections"
import { PageHeader } from "@/components/opngw/page-header"
import { ScenarioList, type HubItem } from "@/components/opngw/scenario-list"
import { SecurityNotifications } from "@/components/opngw/security-notifications"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  ALLOWLISTS,
  BLOCKLISTS,
  COMPONENTS,
  CUSTOM_LISTS,
  HUB_CATALOG,
  HUB_ITEMS,
  NOTIFICATION_EVENTS,
  NOTIFICATION_RULES,
  NOW,
  securityClock,
  testNotification,
} from "@/examples/security"

import { BASE, MockConsole } from "./mock"

const update = (i: HubItem) =>
  i.latestVersion
    ? { ...i, version: i.latestVersion, latestVersion: undefined }
    : i

/**
 * The detection and remediation setup: installed scenarios, parsers, collections and
 * postoverflows with updates; the hub catalogue with install; bouncers and machines with health
 * and API keys; blocklists and allowlists; and notification rules with a test send.
 */
export default function SecurityHubBlock() {
  const [items, setItems] = React.useState(HUB_ITEMS)
  const [catalog, setCatalog] = React.useState(HUB_CATALOG)
  const [components, setComponents] = React.useState(COMPONENTS)
  const [subs, setSubs] = React.useState(BLOCKLISTS)
  const [lists, setLists] = React.useState(CUSTOM_LISTS)
  const [allow, setAllow] = React.useState(ALLOWLISTS)
  const [rules, setRules] = React.useState(NOTIFICATION_RULES)
  return (
    <MockConsole pathname={`${BASE}/firewall`}>
      <PageHeader
        title="Hub & bouncers"
        description="What detects attacks, what applies the decisions, and who hears about it."
      />
      <UnderlineTabs defaultValue="installed">
        <UnderlineTabsList>
          <UnderlineTabsTrigger value="installed">
            Installed
          </UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="hub">Hub</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="bouncers">Bouncers</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="lists">Blocklists</UnderlineTabsTrigger>
          <UnderlineTabsTrigger value="notifications">
            Notifications
          </UnderlineTabsTrigger>
        </UnderlineTabsList>
        <UnderlineTabsContent value="installed">
          <ScenarioList
            items={items}
            onToggle={(name, enabled) =>
              setItems((l) =>
                l.map((i) => (i.name === name ? { ...i, enabled } : i))
              )
            }
            onUpdate={(name) =>
              setItems((l) => l.map((i) => (i.name === name ? update(i) : i)))
            }
            onUpdateAll={(names) =>
              setItems((l) =>
                l.map((i) => (names.includes(i.name) ? update(i) : i))
              )
            }
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="hub">
          <HubCollections
            items={catalog}
            onInstall={async (name) => {
              await new Promise((r) => setTimeout(r, 700))
              const item = catalog.find((i) => i.name === name)
              setCatalog((l) =>
                l.map((i) => (i.name === name ? { ...i, installed: true } : i))
              )
              if (item)
                setItems((l) => [
                  ...l,
                  {
                    name,
                    kind: item.kind,
                    version: item.version,
                    enabled: true,
                    description: item.description,
                  },
                ])
            }}
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="bouncers">
          <BouncerList
            components={components}
            now={securityClock}
            initialNow={NOW}
            onCreateKey={async (name) => {
              await new Promise((r) => setTimeout(r, 400))
              setComponents((l) => [
                ...l,
                {
                  id: `b-${l.length + 1}`,
                  kind: "bouncer",
                  name,
                  type: "nginx",
                },
              ])
              return "ogw_bnc_7Qm4X2pLk9vR3sT8wZ1yB6cN5dH0jF"
            }}
            onRevoke={(id) =>
              setComponents((l) => l.filter((c) => c.id !== id))
            }
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="lists">
          <BlocklistManager
            subscriptions={subs}
            customLists={lists}
            allowlists={allow}
            now={securityClock}
            initialNow={NOW}
            onToggleSubscription={(id, enabled) =>
              setSubs((s) =>
                s.map((b) => (b.id === id ? { ...b, enabled } : b))
              )
            }
            onAddEntries={(id, entries) =>
              setLists((l) =>
                l.map((x) =>
                  x.id === id
                    ? { ...x, entries: [...entries, ...x.entries] }
                    : x
                )
              )
            }
            onRemoveEntry={(id, value) =>
              setLists((l) =>
                l.map((x) =>
                  x.id === id
                    ? {
                        ...x,
                        entries: x.entries.filter((e) => e.value !== value),
                      }
                    : x
                )
              )
            }
            onAddAllow={(id, entry) =>
              setAllow((l) =>
                l.map((x) =>
                  x.id === id ? { ...x, entries: [entry, ...x.entries] } : x
                )
              )
            }
            onRemoveAllow={(id, value) =>
              setAllow((l) =>
                l.map((x) =>
                  x.id === id
                    ? {
                        ...x,
                        entries: x.entries.filter((e) => e.value !== value),
                      }
                    : x
                )
              )
            }
          />
        </UnderlineTabsContent>
        <UnderlineTabsContent value="notifications">
          <SecurityNotifications
            rules={rules}
            eventTypes={NOTIFICATION_EVENTS}
            onTest={testNotification}
            onToggle={(id, enabled) =>
              setRules((r) =>
                r.map((x) => (x.id === id ? { ...x, enabled } : x))
              )
            }
            onDelete={(id) => setRules((r) => r.filter((x) => x.id !== id))}
            onSave={(rule) =>
              setRules((r) =>
                rule.id
                  ? r.map((x) =>
                      x.id === rule.id ? { ...x, ...rule, id: x.id } : x
                    )
                  : [...r, { ...rule, id: `n-${r.length + 1}` }]
              )
            }
          />
        </UnderlineTabsContent>
      </UnderlineTabs>
    </MockConsole>
  )
}
