"use client"

import * as React from "react"

import {
  MailFiltersBuilder,
  MailIdentities,
  type MailSignatureSetting,
  MailSignaturesEditor,
  type MailVacationSettings,
  MailVacationResponder,
} from "@/components/opngw/mail-settings"
import {
  UnderlineTabs,
  UnderlineTabsContent,
  UnderlineTabsList,
  UnderlineTabsTrigger,
} from "@/components/opngw/underline-tabs"
import {
  mailFolders,
  mailIdentities,
  mailLabels,
  mailRules,
  mailSignatures,
} from "@/examples/mail"

/** The mail settings pieces: signatures, filters and rules, vacation responder, addresses. */
export default function MailSettingsDemo() {
  const [signatures, setSignatures] =
    React.useState<MailSignatureSetting[]>(mailSignatures)
  const [defaults, setDefaults] = React.useState<{
    new?: string
    reply?: string
  }>({
    new: "work",
    reply: "short",
  })
  const [rules, setRules] = React.useState(mailRules)
  const [vacation, setVacation] = React.useState<MailVacationSettings>({
    enabled: true,
    start: "2026-12-21",
    end: "2027-01-04",
    subject: "Out of office",
    message:
      "Thanks for your mail. I'm away until January 4 and will answer when I'm back.\n\nAda",
    contactsOnly: true,
    interval: 4,
  })
  const [identities, setIdentities] = React.useState(mailIdentities)
  return (
    <UnderlineTabs defaultValue="signatures" className="w-full max-w-3xl">
      <UnderlineTabsList>
        <UnderlineTabsTrigger value="signatures">
          Signatures
        </UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="filters">Filters</UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="vacation">Vacation</UnderlineTabsTrigger>
        <UnderlineTabsTrigger value="identities">
          Addresses
        </UnderlineTabsTrigger>
      </UnderlineTabsList>
      <UnderlineTabsContent value="signatures" className="pt-4">
        <MailSignaturesEditor
          signatures={signatures}
          onChange={setSignatures}
          defaults={defaults}
          onDefaultsChange={setDefaults}
        />
      </UnderlineTabsContent>
      <UnderlineTabsContent value="filters" className="pt-4">
        <MailFiltersBuilder
          rules={rules}
          onChange={setRules}
          folders={mailFolders.flatMap((f) => [f, ...(f.children ?? [])])}
          mailLabels={mailLabels}
        />
      </UnderlineTabsContent>
      <UnderlineTabsContent value="vacation" className="pt-4">
        <MailVacationResponder
          value={vacation}
          onChange={setVacation}
          today="2026-12-05"
        />
      </UnderlineTabsContent>
      <UnderlineTabsContent value="identities" className="pt-4">
        <MailIdentities
          identities={identities}
          domains={["opngw.com", "opngw.lab"]}
          onAdd={({ name, email }) =>
            setIdentities((all) => [
              ...all,
              {
                id: email,
                name: name || email,
                email,
                kind: "alias",
                dkim: "pending",
              },
            ])
          }
          onRemove={(id) =>
            setIdentities((all) => all.filter((i) => i.id !== id))
          }
          onMakeDefault={(id) =>
            setIdentities((all) =>
              all.map((i) => ({ ...i, default: i.id === id }))
            )
          }
          onVerify={(id) =>
            setIdentities((all) =>
              all.map((i) => (i.id === id ? { ...i, dkim: "verified" } : i))
            )
          }
        />
      </UnderlineTabsContent>
    </UnderlineTabs>
  )
}
