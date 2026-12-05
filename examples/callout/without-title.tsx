import { Callout } from "@/components/opngw/callout"

/** A one-line callout without the title line (`title={null}`). */
export default function CalloutWithoutTitle() {
  return (
    <Callout type="tip" title={null} className="w-full max-w-2xl">
      Press <kbd>/</kbd> anywhere to search the docs.
    </Callout>
  )
}
