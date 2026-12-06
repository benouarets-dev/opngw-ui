import { UnsubscribeForm } from "@/components/opngw/unsubscribe-form"

/** One list and a URL action: a plain form without a list choice that works without JS. */
export default function UnsubscribeFormOneList() {
  return (
    <UnsubscribeForm
      action="/api/newsletter/unsubscribe"
      token="tok_unsub_42"
      email="maya@example.com"
    />
  )
}
