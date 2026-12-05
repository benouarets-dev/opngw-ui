import { Pager } from "@/components/opngw/pager"

/** Page 2 of 80 items; the search parameter `q` is kept in both links. */
export default function PagerDemo() {
  return (
    <div className="w-full max-w-xl">
      <Pager page={2} total={80} params={{ q: "shop" }} />
    </div>
  )
}
