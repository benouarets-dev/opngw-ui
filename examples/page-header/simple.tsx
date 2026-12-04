import { PageHeader } from "@/components/opngw/page-header"

/** Only a title and a description, as on a list page without actions. */
export default function PageHeaderSimple() {
  return (
    <div className="w-full">
      <PageHeader
        title="Certificates"
        description="Certificates of your routes, renewed 30 days before they expire."
      />
    </div>
  )
}
