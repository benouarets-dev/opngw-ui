import { MailList } from "@/components/opngw/mail-list"

/**
 * While a folder loads: skeleton rows at the compact density's height under the toolbar,
 * announced once as a status.
 */
export default function MailListLoading() {
  return (
    <MailList
      threads={[]}
      loading
      density="compact"
      className="h-80 w-full rounded-xl border"
    />
  )
}
