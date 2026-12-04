import { Pager } from "@/components/opngw/pager"

export default function PagerDemo() {
  return (
    <div className="w-full max-w-xl">
      <Pager page={2} total={80} params={{ q: "shop" }} />
    </div>
  )
}
