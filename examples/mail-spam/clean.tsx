import { MailSpamReport } from "@/components/opngw/mail-spam"

/**
 * A clean message, opened: a low score far below the threshold with negative rule hits
 * (signed, known sender). Without `onTrain` the report is read-only.
 */
export default function MailSpamClean() {
  return (
    <MailSpamReport
      defaultOpen
      verdict={{
        score: -1.8,
        threshold: 6,
        bayes: 0.02,
        rules: [
          {
            name: "DKIM_VALID_AU",
            score: -0.1,
            description: "Valid DKIM signature from the author's domain",
          },
          {
            name: "SPF_PASS",
            score: -0.001,
            description: "The sending server is allowed by SPF",
          },
          {
            name: "KNOWN_SENDER",
            score: -1.5,
            description: "The sender is in the address book",
          },
          {
            name: "HTML_MESSAGE",
            score: 0.001,
            description: "The message has an HTML part",
          },
        ],
      }}
      className="w-full max-w-2xl"
    />
  )
}
