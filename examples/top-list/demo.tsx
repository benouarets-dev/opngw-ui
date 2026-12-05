"use client"

import { TopListCard } from "@/registry/opngw/top-list"

import { number, routes } from "../data"

/** Busiest routes linked to their view; error rates above 1 % and 5 % carry a state icon. */
export default function TopListDemo() {
  return (
    <TopListCard
      className="w-full max-w-md"
      title="Busiest routes"
      rows={routes.map((r) => ({
        key: r.key,
        label: r.key,
        value: r.rps,
        display: `${number.format(r.rps)}/s`,
        aside: `${number.format(r.error_rate * 100)} %`,
        tone:
          r.error_rate > 0.05
            ? "danger"
            : r.error_rate > 0.01
              ? "warning"
              : "default",
        toneLabel:
          r.error_rate > 0.05
            ? "Error rate above 5 %"
            : r.error_rate > 0.01
              ? "Error rate above 1 %"
              : undefined,
        href: "#",
      }))}
      footer="Requests per second over the last five minutes."
    />
  )
}
