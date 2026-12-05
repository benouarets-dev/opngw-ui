"use client"

import {
  SectionBlog,
  type SectionBlogProps,
} from "@/components/opngw/section-blog"
import { sample } from "@/examples/sections"

/** The blog section, horizontal cards variant. */
export default function SectionBlogHorizontal() {
  return <SectionBlog {...sample<SectionBlogProps>("blog", "horizontal")} />
}
