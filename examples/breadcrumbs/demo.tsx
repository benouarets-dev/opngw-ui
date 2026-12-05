"use client"

import { Breadcrumbs } from "@/components/opngw/breadcrumbs"
import { trail } from "@/examples/standard"

/** A six-step trail; the middle collapses into a menu past four steps. */
export default function BreadcrumbsDemo() {
  return <Breadcrumbs items={trail} />
}
