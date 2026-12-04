import { DetailList } from "@/components/opngw/detail-list"

export default function DetailListDemo() {
  return (
    <div className="w-full max-w-2xl">
      <DetailList
        title="Details"
        items={[
          { label: "Image", value: "ghcr.io/example/shop:1.4.2" },
          { label: "Region", value: "Falkenstein (fsn1)" },
          { label: "Replicas", value: "2" },
          { label: "Created", value: "Jan 12, 2026" },
        ]}
      />
    </div>
  )
}
