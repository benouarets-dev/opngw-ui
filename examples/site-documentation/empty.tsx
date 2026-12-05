import { SiteDocumentation } from "@/components/opngw/site-documentation"

/**
 * A new site without photos or defects: the empty state invites the first photo, and the tag
 * filter offers the job's own tags.
 */
export default function SiteDocumentationEmpty() {
  return (
    <SiteDocumentation
      photos={[]}
      tags={["Before", "Rough-in", "Defect", "After"]}
      author="Mira Schulte"
      className="w-full"
    />
  )
}
