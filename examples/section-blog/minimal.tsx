"use client"

import {
  SectionBlog,
  type SectionBlogProps,
} from "@/components/opngw/section-blog"
import { sample } from "@/examples/sections"

/** The blog section, minimal variant. */
export default function SectionBlogMinimal() {
  return <SectionBlog {...sample<SectionBlogProps>("blog", "minimal")} />
}
