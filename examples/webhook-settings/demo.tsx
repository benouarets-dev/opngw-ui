"use client"

import {
  type WebhookDelivery,
  WebhookSettings,
} from "@/components/opngw/webhook-settings"
import {
  CMS_DELIVERIES,
  CMS_TYPES,
  CMS_WEBHOOKS,
  fakeDelivery,
} from "@/examples/cms"

/**
 * Three endpoints for publish events. Send a test, expand a delivery for its request and
 * response, or redeliver a failed one.
 */
export default function WebhookSettingsDemo() {
  return (
    <WebhookSettings
      className="w-full"
      defaultWebhooks={CMS_WEBHOOKS}
      defaultDeliveries={CMS_DELIVERIES}
      collections={CMS_TYPES.map((t) => ({ id: t.id, label: t.label }))}
      onTest={fakeDelivery}
      onRedeliver={(d: WebhookDelivery) =>
        new Promise((resolve) =>
          setTimeout(
            () =>
              resolve({
                ...d,
                id: `${d.id}-r${Math.random().toString(36).slice(2, 5)}`,
                at: "2026-12-05T10:31:00Z",
                status: 200,
                durationMs: 160,
                attempt: (d.attempt ?? 1) + 1,
                response: '{"queued":true}',
              }),
            600
          )
        )
      }
    />
  )
}
