import { DetailList } from "@/components/opngw/detail-list"

/** `rows`: label left, value right, for the narrow rail of a detail page. */
export default function DetailListRows() {
  return (
    <div className="w-full max-w-xs">
      <DetailList
        rows
        items={[
          { label: "Status", value: "Running" },
          { label: "CPU", value: "500m" },
          { label: "Memory", value: "512Mi" },
        ]}
      />
    </div>
  )
}
