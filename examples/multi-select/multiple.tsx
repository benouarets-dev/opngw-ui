"use client"

import { MultiSelect } from "@/components/opngw/multi-select"
import { regions } from "@/examples/standard"

/** At most three values, one chip visible before “+n”; posted as `regions` in a form. */
export default function MultiSelectMultiple() {
  return (
    <form
      className="flex w-full max-w-sm flex-col gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        alert(JSON.stringify(data.getAll("regions")))
      }}
    >
      <MultiSelect
        aria-label="Regions"
        name="regions"
        options={regions}
        maxSelected={3}
        maxVisible={1}
        searchable
        defaultValue={["eu-central", "us-east"]}
      />
      <button
        type="submit"
        className="self-start rounded-md border px-2.5 py-1 text-sm hover:bg-muted"
      >
        Submit
      </button>
    </form>
  )
}
