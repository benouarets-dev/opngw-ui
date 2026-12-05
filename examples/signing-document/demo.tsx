"use client"

import {
  fieldBox,
  fieldFont,
  SigningPages,
} from "@/components/opngw/signing-document"
import {
  SAMPLE_PDF,
  SAMPLE_RECIPIENTS,
  SAMPLE_TEMPLATE,
} from "@/examples/signing"

/** The sample agreement with the template's fields as coloured boxes, placed in PDF points. */
export default function SigningDocumentDemo() {
  return (
    <div className="h-[36rem] w-full overflow-auto rounded-xl border bg-muted/40 p-4">
      <SigningPages
        src={SAMPLE_PDF}
        zoom={0.9}
        renderPage={(page, size) =>
          SAMPLE_TEMPLATE.fields
            .filter((f) => f.page === page)
            .map((f) => {
              const color = SAMPLE_RECIPIENTS.find(
                (r) => r.id === f.recipientId
              )?.color
              return (
                <span
                  key={f.id}
                  className="absolute flex items-center truncate rounded-[2px] border px-[0.3em]"
                  style={{
                    ...fieldBox(f, size),
                    fontSize: fieldFont(f, size),
                    borderColor: color,
                    color,
                    background: `color-mix(in oklab, ${color} 12%, white)`,
                  }}
                >
                  {f.label ?? f.type}
                </span>
              )
            })
        }
      />
    </div>
  )
}
