import { JsonViewer } from "@/components/opngw/json-viewer"

const event = {
  id: "evt_01JDZ8",
  type: "deployment.succeeded",
  created: "2026-12-05T10:42:00Z",
  data: {
    app: "shop-web",
    commit: { sha: "4f2c9e1", message: "Pay with a saved card in one step" },
    regions: ["fra", "ams"],
    replicas: 2,
    preview: false,
    url: null,
  },
}

/** A webhook event, two levels open; hover a value for its path. */
export default function JsonViewerDemo() {
  return <JsonViewer value={event} className="w-full max-w-xl" />
}
