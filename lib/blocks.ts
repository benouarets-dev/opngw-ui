// Blocks are composed pages in blocks/<name>.tsx (default export, mock data from blocks/mock.tsx).
// They are found by file name; the title comes from the name, the description from the JSDoc of
// the default export.
import { readdirSync } from "node:fs"
import path from "node:path"

import { readSource } from "./registry"

export interface BlockInfo {
  name: string
  title: string
}

const TITLES: Record<string, string> = {
  "console-shell": "Console shell",
  "list-page": "List page",
  "detail-page": "Detail page",
  "create-flow": "Create flow",
  "log-explorer": "Log explorer",
  "app-overview": "Application overview",
  "app-architecture": "Applications: architecture",
  "storage-buckets": "Storage buckets",
  "storage-browser": "Bucket browser",
  "database-explorer": "Database explorer",
  "db-studio": "Databases: studio",
  "db-studio-schema": "Databases: schema",
  "settings-members": "Members",
  "cli-device-approval": "CLI device approval",
  "shop-storefront": "Shop: storefront",
  "shop-checkout": "Shop: cart and checkout",
  "shop-order": "Shop: order status",
  "shop-admin": "Shop: admin",
  "shop-orders": "Shop: orders",
  "shop-order-detail": "Shop: order detail",
  "shop-products-admin": "Shop: products & variants",
  "shop-inventory": "Shop: inventory",
  "shop-discounts": "Shop: discounts",
  "shop-dashboard": "Shop: dashboard",
  "store-collection": "Store: collection",
  "store-product": "Store: product page",
  "store-cart-checkout": "Store: cart & checkout",
  "store-account": "Store: account",
  "support-help-center": "Support: help center",
  "support-article": "Support: article",
  "support-live-chat": "Support: live chat",
  "support-dashboard": "Support: dashboard",
  "support-portal": "Support: customer portal",
  "ticket-request": "Help desk: request form",
  "ticket-inbox": "Help desk: inbox",
  "ticket-detail": "Help desk: ticket",
  "documents-browser": "Documents: library",
  "documents-detail": "Documents: document",
  "notes-page": "Documents: notes",
  "document-workspace": "Documents: editor",
  "chat-room": "Chat: room",
  "mail-app": "Mail: inbox",
  "groupware-app": "Mail: suite",
  "calendar-app": "Mail: calendar",
  "contacts-app": "Mail: contacts",
  "mail-settings": "Mail: settings",
  "mail-admin": "Mail: admin",
  "project-board": "Projects: board",
  "project-backlog": "Projects: backlog",
  "project-issue": "Projects: issue",
  "project-roadmap": "Projects: roadmap",
  "team-calendar": "Projects: calendar",
  "app-settings": "Application settings",
  "billing-plans": "Billing and plans",
  "dashboard-overview": "Dashboards: overview",
  "dashboard-builder": "Dashboards: builder",
  "dashboard-saas": "Dashboards: SaaS metrics",
  "dashboard-ecommerce": "Dashboards: e-commerce",
  "dashboard-infra": "Dashboards: infrastructure",
  "dashboard-marketing": "Dashboards: marketing",
  "dashboard-builder-pro": "Dashboards: chart builder",
  "analytics-dashboard": "Analytics: website",
  "analytics-realtime": "Analytics: realtime",
  "analytics-insights": "Analytics: funnels & retention",
  "security-overview": "Security: overview",
  "security-alerts": "Security: alerts & decisions",
  "security-ip": "Security: IP reputation",
  "security-waf": "Security: WAF & rate limits",
  "security-hub": "Security: hub & bouncers",
  "docs-page": "Docs: article",
  "docs-home": "Docs: home",
  "settings-form": "Forms: settings",
  "trades-dashboard": "Trades: dashboard",
  "trades-dispatch": "Trades: dispatch board",
  "trades-job": "Trades: job",
  "trades-mobile": "Trades: mobile job view",
  "signing-prepare": "Signing: prepare",
  "signing-sign": "Signing: sign",
  "signing-envelopes": "Signing: envelopes",
  "invoice-editor": "Commerce: quote & invoice",
  "invoices-overview": "Commerce: invoices",
  "receipt-inbox": "Documents: receipts",
  "crm-contacts": "CRM: contacts",
  "crm-contact": "CRM: contact record",
  "crm-company": "CRM: company",
  "crm-pipeline": "CRM: deals pipeline",
  "crm-deal": "CRM: deal record",
  "crm-dashboard": "CRM: sales dashboard",
  "crm-sequences": "CRM: sequences",
  "crm-booking": "CRM: booking page",
  "cms-collections": "CMS: entries",
  "cms-entry": "CMS: entry editor",
  "cms-schema": "CMS: content model",
  "cms-media": "CMS: media library",
  "cms-navigation": "CMS: navigation & redirects",
  "cms-page-builder": "CMS: page builder",
  "page-saas": "Pages: SaaS landing",
  "page-agency": "Pages: agency",
  "page-product": "Pages: product launch",
  "page-onboarding": "Page: onboarding",
  "page-status": "Page: status page",
  "page-changelog": "Page: changelog",
  "page-settings": "Page: settings layout",
  "page-errors": "Page: errors & empty states",
  "agents-dashboard": "Agents: dashboard",
  "agents-org": "Agents: org chart",
  "agent-detail": "Agents: agent",
  "agent-run": "Agents: run",
  "agents-approvals": "Agents: approvals",
  "agents-goals": "Agents: goals",
}

/** Shared mock data, not blocks. */
const HELPERS = ["mock.tsx", "app-data.tsx"]

/** Order of the blocks; others follow by name. */
const ORDER = Object.keys(TITLES)

export function getBlocks(): BlockInfo[] {
  const names = readdirSync(path.join(process.cwd(), "blocks"))
    .filter((f) => f.endsWith(".tsx") && !HELPERS.includes(f))
    .map((f) => f.slice(0, -4))
  return names
    .sort((a, b) => {
      const ia = ORDER.indexOf(a)
      const ib = ORDER.indexOf(b)
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || a.localeCompare(b)
    })
    .map((name) => ({
      name,
      title:
        TITLES[name] ??
        name.replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase()),
    }))
}

export function blockFile(name: string) {
  return `blocks/${name}.tsx`
}

export async function blockDescription(name: string) {
  const code = await readSource(blockFile(name)).catch(() => "")
  const match = /\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export default/.exec(code)
  return match?.[1]
    .split("\n")
    .map((line) => line.replace(/^\s*\*\s?/, ""))
    .join(" ")
    .replace(/\s+/g, " ")
    .trim()
}

export async function loadBlock(
  name: string
): Promise<React.ComponentType | undefined> {
  if (!/^[a-z0-9-]+$/.test(name)) return undefined
  try {
    const mod = await import(`@/blocks/${name}.tsx`)
    return mod.default
  } catch {
    return undefined
  }
}
