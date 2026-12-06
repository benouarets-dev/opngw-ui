import { EmailBuilder } from "@/components/opngw/email-builder"
import { DOUBLE_OPT_IN_TEMPLATE } from "@/components/opngw/email-templates"

/**
 * Server-first: inside a form the builder posts its JSON under `name` (a hidden field), so a
 * Server Action receives `content` with the rest of the form and renders it with
 * `renderEmail()`. Enter in a property field does not submit the form.
 */
export default function EmailBuilderForm() {
  return (
    <form className="w-full" action="#" method="post">
      <EmailBuilder
        name="content"
        defaultValue={DOUBLE_OPT_IN_TEMPLATE.document}
      />
    </form>
  )
}
