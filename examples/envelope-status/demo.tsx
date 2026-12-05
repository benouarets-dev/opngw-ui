"use client"

import * as React from "react"

import {
  EnvelopeDetail,
  EnvelopeList,
} from "@/components/opngw/envelope-status"
import { SAMPLE_ENVELOPES } from "@/examples/signing"

/** Envelopes in every status; choose one to see its recipients and audit trail. */
export default function EnvelopeStatusDemo() {
  const [selected, setSelected] = React.useState(SAMPLE_ENVELOPES[2].id)
  const envelope = SAMPLE_ENVELOPES.find((e) => e.id === selected)
  return (
    <div className="grid w-full gap-6 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
      <EnvelopeList
        envelopes={SAMPLE_ENVELOPES}
        selected={selected}
        onSelect={(e) => setSelected(e.id)}
      />
      {envelope && (
        <EnvelopeDetail
          envelope={envelope}
          onRemind={() => {}}
          onResend={() => {}}
          onVoid={() => {}}
          onDownload={() => {}}
        />
      )}
    </div>
  )
}
