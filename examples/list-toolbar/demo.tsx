import { ListToolbar } from "@/components/opngw/list-toolbar"

/** Search, a status filter with a chosen option, sorting and the grid/list toggle. */
export default function ListToolbarDemo() {
  return (
    <div className="flex w-full items-center gap-2">
      <ListToolbar
        state={{ q: undefined, status: "live" }}
        sorts={[{ label: "Name" }, { value: "newest", label: "Newest" }]}
        filters={[
          {
            param: "status",
            options: [
              { value: "live", label: "Live" },
              { value: "failed", label: "Failed" },
            ],
          },
        ]}
        view="list"
        placeholder="Search applications…"
      />
    </div>
  )
}
