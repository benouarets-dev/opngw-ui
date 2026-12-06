import { PreferenceCenter } from "@/components/opngw/preference-center"
import { newsletterLists } from "@/examples/newsletter"
import {
  savePreferences,
  unsubscribeAll,
} from "@/examples/newsletter-actions-public"

/**
 * The preference center: topics, frequency, a new address (confirmed by link) and unsubscribe
 * from everything behind a confirmation checkbox.
 */
export default function PreferenceCenterDemo() {
  return (
    <PreferenceCenter
      action={savePreferences}
      unsubscribeAllAction={unsubscribeAll}
      token="tok_pref_42"
      email="maya@example.com"
      lists={newsletterLists.filter((l) => l.public)}
      subscribed={["product", "events"]}
      frequency="weekly"
    />
  )
}
