import { MailboxNav } from "@/components/opngw/mailbox-nav"
import { mailFolders } from "@/examples/mail"

/**
 * One account and no labels: no account switcher, fewer system folders, "Projects" collapsed
 * and "Sent" open. Nothing but data is passed, so it renders from a Server Component.
 */
export default function MailboxNavSingleAccount() {
  return (
    <MailboxNav
      current="sent"
      counts={{ inbox: 4, drafts: 2 }}
      systemFolders={["inbox", "starred", "sent", "drafts", "trash"]}
      folders={mailFolders}
      defaultCollapsed={["projects"]}
      className="h-[26rem] w-full max-w-xs rounded-xl border p-3"
    />
  )
}
