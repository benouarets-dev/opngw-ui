import { AudienceManager } from "@/components/opngw/audience-manager"
import {
  newsletterLists,
  newsletterSegments,
  newsletterTags,
  segmentFields,
} from "@/examples/newsletter"
import { saveAudience } from "@/examples/newsletter-actions-audience"

/**
 * Server-first: the page passes the lists and segments with the counts it loaded and one Server
 * Action per change. `createListAction` gets `name`, `description` and `public`;
 * `renameListAction` `id` and `name`; `saveSegmentAction` `id`, `name`, `match`, `listId` and the
 * rules as JSON in `rules`; the delete actions `id`. The actions revalidate the page.
 */
export default function AudienceManagerServer() {
  return (
    <AudienceManager
      className="w-full"
      lists={newsletterLists}
      segments={newsletterSegments}
      fields={segmentFields}
      tags={newsletterTags}
      createListAction={saveAudience}
      renameListAction={saveAudience}
      deleteListAction={saveAudience}
      saveSegmentAction={saveAudience}
      deleteSegmentAction={saveAudience}
    />
  )
}
