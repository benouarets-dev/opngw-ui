"use client"

import { BoxIcon, GitBranchIcon } from "lucide-react"

import { DataTable } from "@/components/opngw/data-table"
import { ListToolbar } from "@/components/opngw/list-toolbar"
import { NameCell } from "@/components/opngw/name-cell"
import { NewButton } from "@/components/opngw/new-button"
import { PageHeader } from "@/components/opngw/page-header"
import { Pager } from "@/components/opngw/pager"
import { RowActions } from "@/components/opngw/row-actions"
import { StatusBadge, type Tone } from "@/components/opngw/status-badge"
import { save } from "@/examples/action-form/actions"

import { BASE, MockConsole, MockLink } from "./mock"

const APPS: {
  name: string
  env: string
  branch: string
  status: string
  tone: Tone
  replicas: number
  deployed: string
}[] = [
  {
    name: "shop",
    env: "production",
    branch: "main",
    status: "Live",
    tone: "success",
    replicas: 3,
    deployed: "2 hours ago",
  },
  {
    name: "api",
    env: "production",
    branch: "main",
    status: "Live",
    tone: "success",
    replicas: 2,
    deployed: "5 hours ago",
  },
  {
    name: "admin",
    env: "production",
    branch: "main",
    status: "Building",
    tone: "warning",
    replicas: 1,
    deployed: "just now",
  },
  {
    name: "docs",
    env: "preview",
    branch: "feat/search",
    status: "Failed",
    tone: "danger",
    replicas: 0,
    deployed: "yesterday",
  },
  {
    name: "edge",
    env: "production",
    branch: "main",
    status: "Sleeping",
    tone: "neutral",
    replicas: 0,
    deployed: "3 days ago",
  },
  {
    name: "worker",
    env: "production",
    branch: "main",
    status: "Live",
    tone: "success",
    replicas: 1,
    deployed: "4 days ago",
  },
]

/** A list page in the console: header, toolbar with search, filters and view, the table and paging. */
export default function ListPageBlock() {
  return (
    <MockConsole pathname={`${BASE}/applications`}>
      <PageHeader
        title="Applications"
        description="Services, sites and workers of this tenant, deployed from images or repositories."
        docs="https://opngw.com/docs"
      >
        <NewButton href="#" linkAs={MockLink}>
          New application
        </NewButton>
      </PageHeader>
      <DataTable
        id="block-applications"
        linkAs={MockLink}
        toolbar={
          <ListToolbar
            state={{}}
            linkAs={MockLink}
            placeholder="Search applications…"
            sorts={[{ label: "Name" }, { value: "newest", label: "Newest" }]}
            filters={[
              {
                param: "status",
                options: [
                  { value: "live", label: "Live" },
                  { value: "failed", label: "Failed" },
                ],
              },
            ]}
          />
        }
        columns={[
          { id: "name", header: "Name", sortable: true },
          { id: "env", header: "Environment", sortable: true },
          { id: "branch", header: "Branch" },
          { id: "status", header: "Status" },
          {
            id: "replicas",
            header: "Replicas",
            align: "right",
            sortable: true,
          },
          { id: "deployed", header: "Deployed" },
          { id: "actions", header: "", align: "right" },
        ]}
        rows={APPS.map((app) => ({
          id: app.name,
          cells: {
            name: (
              <NameCell icon={BoxIcon} href="#" linkAs={MockLink}>
                {app.name}
              </NameCell>
            ),
            env: app.env,
            branch: (
              <span className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground">
                <GitBranchIcon className="size-3.5" />
                {app.branch}
              </span>
            ),
            status: (
              <StatusBadge tone={app.tone} pulse={app.tone === "warning"}>
                {app.status}
              </StatusBadge>
            ),
            replicas: app.replicas,
            deployed: (
              <span className="text-muted-foreground">{app.deployed}</span>
            ),
            actions: (
              <RowActions
                label={`Actions for ${app.name}`}
                linkAs={MockLink}
                actions={[
                  { kind: "link", label: "Open", href: "#" },
                  { label: "Redeploy", action: save, success: "Redeploying" },
                  {
                    label: "Delete",
                    action: save,
                    destructive: true,
                    confirm: `${app.name} will be deleted. This cannot be undone.`,
                  },
                ]}
              />
            ),
          },
          sortValues: { name: app.name },
        }))}
        empty="No applications yet"
        footer={<Pager page={1} total={32} size={6} />}
      />
    </MockConsole>
  )
}
