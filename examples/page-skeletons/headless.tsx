import { PageSkeleton } from "@/components/opngw/page-skeletons"

/** Without the page header, for a list inside a card or a tab. */
export default function PageSkeletonsHeadless() {
  return (
    <div className="grid w-full gap-6 lg:grid-cols-2">
      <PageSkeleton type="table" header={false} rows={4} />
      <PageSkeleton type="form" header={false} rows={3} />
    </div>
  )
}
