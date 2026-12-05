"use client"

import { ActivityFeed } from "@/components/opngw/activity-feed"
import { CronEditor } from "@/components/opngw/cron-editor"
import { DiffViewer } from "@/components/opngw/diff-viewer"
import { EnvEditor } from "@/components/opngw/env-editor"
import { PageHeader } from "@/components/opngw/page-header"
import { SectionCard } from "@/components/opngw/section-card"
import { TagInput } from "@/components/opngw/tag-input"
import { Button } from "@/components/ui/button"
import {
  activity,
  envVariables,
  manifestAfter,
  manifestBefore,
} from "@/examples/gaps"

import { BASE, MockConsole } from "./mock"

/**
 * An application's settings: environment variables with secrets and .env import, domains, a
 * scheduled job, the change of the manifest since the last deployment and the activity.
 */
export default function AppSettingsBlock() {
  return (
    <MockConsole pathname={`${BASE}/applications`}>
      <PageHeader
        title="shop-web"
        description="Settings of the application; changes apply with the next deployment."
      >
        <Button>Save and redeploy</Button>
      </PageHeader>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="flex min-w-0 flex-col gap-6">
          <SectionCard
            title="Environment variables"
            description="Secrets are encrypted and cannot be read back."
          >
            <EnvEditor defaultValue={envVariables} />
          </SectionCard>
          <SectionCard
            title="Domains"
            description="Requests to these hosts reach the application."
          >
            <TagInput
              label="Domains"
              defaultValue={["shop.example.com", "www.example.com"]}
            />
          </SectionCard>
          <SectionCard
            title="Nightly export"
            description="Runs scripts/export.ts on a schedule."
          >
            <CronEditor
              defaultValue="0 2 * * *"
              now={new Date("2026-12-05T08:00:00Z")}
            />
          </SectionCard>
          <SectionCard
            title="Pending changes"
            description="Manifest compared with the running deployment."
          >
            <DiffViewer
              before={manifestBefore}
              after={manifestAfter}
              fileName="opngw.yaml"
              context={1}
            />
          </SectionCard>
        </div>
        <SectionCard title="Activity">
          <ActivityFeed days={activity} />
        </SectionCard>
      </div>
    </MockConsole>
  )
}
