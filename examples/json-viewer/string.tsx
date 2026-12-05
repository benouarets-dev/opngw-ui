import { JsonViewer } from "@/components/opngw/json-viewer"

const body = JSON.stringify({
  error: {
    code: "rate_limited",
    message: "Too many requests, retry after 30 seconds.",
    retry_after: 30,
    details: [
      { field: "Authorization", issue: "token used from 3 regions" },
      { field: null, issue: "burst limit 100 per 10 s" },
    ],
  },
})

/** A raw response body as a string, parsed and fully collapsed (`defaultOpen={1}`) in a short box. */
export default function JsonViewerString() {
  return (
    <JsonViewer
      value={body}
      defaultOpen={1}
      label="Response body"
      className="max-h-64 w-full max-w-lg"
    />
  )
}
