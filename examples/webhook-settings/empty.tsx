import { WebhookSettings } from "@/components/opngw/webhook-settings"

/**
 * A site without endpoints yet: the empty state leads to the first webhook, and the deliveries
 * log stays empty until one fires.
 */
export default function WebhookSettingsEmpty() {
  return (
    <WebhookSettings
      defaultWebhooks={[]}
      defaultDeliveries={[]}
      collections={[
        { id: "posts", label: "Blog posts" },
        { id: "pages", label: "Pages" },
      ]}
      className="w-full"
    />
  )
}
