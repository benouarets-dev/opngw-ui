"use client"

import {
  SectionBlog,
  type SectionBlogProps,
} from "@/components/opngw/section-blog"
import { sample } from "@/examples/sections"

/** The blog section, featured variant. */
export default function SectionBlogFeatured() {
  return <SectionBlog {...sample<SectionBlogProps>("blog", "featured")} />
}
