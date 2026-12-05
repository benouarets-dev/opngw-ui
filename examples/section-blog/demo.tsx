"use client"

import {
  SectionBlog,
  type SectionBlogProps,
} from "@/components/opngw/section-blog"
import { sample } from "@/examples/sections"

/** The blog section, cards variant. */
export default function SectionBlogDemo() {
  return <SectionBlog {...sample<SectionBlogProps>("blog", "cards")} />
}
