"use client"

import * as React from "react"

import { InlineEdit } from "@/components/opngw/inline-edit"

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

/** Number (formatted by locale), select, an empty value and an async save that can fail. */
export default function InlineEditTypes() {
  const [limit, setLimit] = React.useState("250000")
  const [region, setRegion] = React.useState("eu-central")
  const [owner, setOwner] = React.useState("")
  const [domain, setDomain] = React.useState("api.acme.dev")
  return (
    <dl className="grid w-full max-w-md grid-cols-[8rem_1fr] items-center gap-x-4 gap-y-3 text-sm">
      <dt className="text-muted-foreground">Monthly limit</dt>
      <dd>
        <InlineEdit
          label="Monthly limit"
          type="number"
          locale="de"
          value={limit}
          onSave={setLimit}
        />
      </dd>
      <dt className="text-muted-foreground">Region</dt>
      <dd>
        <InlineEdit
          label="Region"
          type="select"
          value={region}
          onSave={setRegion}
          options={[
            { value: "eu-central", label: "Frankfurt (eu-central)" },
            { value: "eu-west", label: "Dublin (eu-west)" },
            { value: "us-east", label: "Virginia (us-east)" },
          ]}
        />
      </dd>
      <dt className="text-muted-foreground">Owner</dt>
      <dd>
        <InlineEdit
          label="Owner"
          value={owner}
          onSave={setOwner}
          placeholder="Nobody yet"
        />
      </dd>
      <dt className="text-muted-foreground">Domain</dt>
      <dd>
        <InlineEdit
          label="Domain"
          value={domain}
          onSave={async (v) => {
            await wait(600)
            if (!v.endsWith(".dev"))
              throw new Error("Only .dev domains in this demo.")
            setDomain(v)
          }}
        />
      </dd>
      <dt className="text-muted-foreground">Created</dt>
      <dd>
        <InlineEdit
          label="Created"
          value="2026-03-14"
          onSave={() => {}}
          disabled
        />
      </dd>
    </dl>
  )
}
