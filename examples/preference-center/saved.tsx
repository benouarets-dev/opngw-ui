import { PreferenceCenter } from "@/components/opngw/preference-center"
import { newsletterLists } from "@/examples/newsletter"

/** After a URL post the page passes the outcome: saved. Plain forms, no JS needed. */
export default function PreferenceCenterSaved() {
  return (
    <PreferenceCenter
      action="/api/newsletter/preferences"
      unsubscribeAllAction="/api/newsletter/unsubscribe-all"
      token="tok_pref_42"
      email="maya@example.com"
      lists={newsletterLists.filter((l) => l.public)}
      subscribed={["product"]}
      state={{ status: "saved" }}
    />
  )
}
