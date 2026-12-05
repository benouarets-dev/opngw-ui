"use client"

import { LinkIcon, Share2Icon, Trash2Icon } from "lucide-react"

import { type Action, ActionForm } from "@/components/opngw/action-form"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"

/** An existing share link; dates come formatted. */
export interface ShareLink {
  id: string
  /** "Expires in 6 days". */
  expires: string
  /** "Created today by Ada". */
  created?: string
}

/** The texts of the share dialog. */
export interface ShareDialogLabels {
  trigger: string
  title: string
  description: string
  expiry: string
  create: string
  linkTitle: string
  linkDescription: string
  active: string
  revoke: string
  revoked: string
  copy: string
}

export const SHARE_DIALOG_LABELS: ShareDialogLabels = {
  trigger: "Share",
  title: "Share a link",
  description:
    "Anyone with the link can download the current version until it expires.",
  expiry: "Expires after",
  create: "Create link",
  linkTitle: "Share link",
  linkDescription: "Copy it now: it is shown only once.",
  active: "Active links",
  revoke: "Revoke",
  revoked: "Link revoked",
  copy: "Copy",
}

/**
 * Share a document with a link that expires: choose how long, create it (the action returns
 * the URL as `secret`, shown once with a copy button) and revoke active links. Submits `expiry`
 * (one of the `expiries` values) to `create` and `linkId` to `revoke`.
 */
export function ShareDialog({
  create,
  revoke,
  links = [],
  expiries,
  labels: custom,
}: {
  create: Action
  revoke?: Action
  links?: ShareLink[]
  /** The choices, e.g. `[{ value: "3600", label: "1 hour" }]`; the first is the default. */
  expiries: { value: string; label: string }[]
  labels?: Partial<ShareDialogLabels>
}) {
  const labels = { ...SHARE_DIALOG_LABELS, ...custom }
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Share2Icon data-icon="inline-start" />
        {labels.trigger}
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          <DialogDescription>{labels.description}</DialogDescription>
        </DialogHeader>
        <ActionForm
          action={create}
          submit={labels.create}
          labels={{
            secretTitle: labels.linkTitle,
            secretDescription: labels.linkDescription,
            copy: labels.copy,
          }}
          layout={({ outcome, button }) => (
            <div className="flex flex-col gap-3">
              <label className="flex items-end gap-2">
                <span className="flex flex-1 flex-col gap-1.5">
                  <span className="text-xs font-medium text-muted-foreground">
                    {labels.expiry}
                  </span>
                  <NativeSelect
                    name="expiry"
                    defaultValue={expiries[0]?.value}
                    className="w-full"
                  >
                    {expiries.map((e) => (
                      <NativeSelectOption key={e.value} value={e.value}>
                        {e.label}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </span>
                {button}
              </label>
              {outcome}
            </div>
          )}
        />
        {links.length > 0 && (
          <section className="flex flex-col gap-2 border-t pt-4">
            <h3 className="text-xs font-medium text-muted-foreground">
              {labels.active}
            </h3>
            <ul className="flex flex-col divide-y rounded-lg border">
              {links.map((link) => (
                <li
                  key={link.id}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm"
                >
                  <LinkIcon
                    aria-hidden
                    className="size-3.5 text-muted-foreground"
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span>{link.expires}</span>
                    {link.created && (
                      <span className="truncate text-xs text-muted-foreground">
                        {link.created}
                      </span>
                    )}
                  </span>
                  {revoke && (
                    <ActionForm
                      action={revoke}
                      submit={labels.revoke}
                      icon={<Trash2Icon />}
                      variant="destructive"
                      success={labels.revoked}
                    >
                      <input type="hidden" name="linkId" value={link.id} />
                    </ActionForm>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}
      </DialogContent>
    </Dialog>
  )
}
