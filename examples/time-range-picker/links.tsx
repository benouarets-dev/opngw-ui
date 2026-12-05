"use client"

import { TimeRangePicker } from "@/components/opngw/time-range-picker"

/** As links: each preset points at `?range=…`, for a Server Component page. */
export default function TimeRangePickerLinks() {
  return <TimeRangePicker value="7d" href={(v) => `?range=${v}`} />
}
