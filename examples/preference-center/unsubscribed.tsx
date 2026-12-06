import { PreferenceCenter } from "@/components/opngw/preference-center"
import { newsletterLists } from "@/examples/newsletter"

/** After "unsubscribe from all". */
export default function PreferenceCenterUnsubscribed() {
  return (
    <PreferenceCenter
      action="/api/newsletter/preferences"
      unsubscribeAllAction="/api/newsletter/unsubscribe-all"
      token="tok_pref_42"
      email="maya@example.com"
      lists={newsletterLists}
      state={{ status: "unsubscribed" }}
    />
  )
}
