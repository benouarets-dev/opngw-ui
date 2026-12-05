import { SigningPages } from "@/components/opngw/signing-document"

/** A document that cannot be loaded (a missing file): the failure text, in German. */
export default function SigningDocumentLoadFailed() {
  return (
    <div className="w-full rounded-xl border bg-muted/40 p-4">
      <SigningPages
        src="/examples/missing-agreement.pdf"
        labels={{
          loading: "Dokument wird geladen…",
          failed: "Das Dokument konnte nicht geladen werden.",
          page: "Seite {page} von {pages}",
        }}
      />
    </div>
  )
}
