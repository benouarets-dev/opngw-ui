"use client"

import { TopListCard } from "@/registry/opngw/top-list"

import { number, routes } from "../data"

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
        href: "#",
      }))}
      footer="Requests per second over the last five minutes."
    />
  )
}
