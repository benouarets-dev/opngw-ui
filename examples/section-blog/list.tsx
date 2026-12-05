"use client"

import {
  SectionBlog,
  type SectionBlogProps,
} from "@/components/opngw/section-blog"
import { sample } from "@/examples/sections"

/** The blog section, list variant. */
export default function SectionBlogList() {
  return <SectionBlog {...sample<SectionBlogProps>("blog", "list")} />
}
