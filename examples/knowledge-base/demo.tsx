"use client"

import { toast } from "sonner"

import { HelpCenterHome } from "@/components/opngw/knowledge-base"
import { Button } from "@/components/ui/button"
import { HELP_ARTICLES, HELP_CATEGORIES } from "@/examples/support"

/**
 * The help centre's home with a hero search: type “refund” or “tracking” for instant results
 * (arrow keys and Enter work), the categories as cards and the popular articles.
 */
export default function KnowledgeBaseDemo() {
  return (
    <HelpCenterHome
      categories={HELP_CATEGORIES}
      articles={HELP_ARTICLES.filter((a) => a.visibility === "public")}
      onSearch={(q) => toast(`Search all results for “${q}”`)}
      onOpenArticle={(a) => toast(`Open “${a.title}”`)}
      contact={
        <Button onClick={() => toast("Submit a request")}>
          Submit a request
        </Button>
      }
      className="w-full"
    />
  )
}
