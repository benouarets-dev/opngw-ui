import { Callout } from "@/components/opngw/callout"

/** Every kind of callout, from a note to a danger. */
export default function CalloutDemo() {
  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <Callout type="note">
        Applications scale to zero after 15 minutes without requests.
      </Callout>
      <Callout type="tip">
        Run <code>opngw logs --follow</code> in a second terminal while you
        deploy.
      </Callout>
      <Callout type="important">
        The health check must answer within two seconds.
      </Callout>
      <Callout type="warning">
        Changing the port restarts every replica.
      </Callout>
      <Callout type="danger" title="Deleting a project">
        Removes its databases and buckets for good. There is no undo.
      </Callout>
    </div>
  )
}
