"use client"

import {
  StatusIncidents,
  StatusSubscribe,
} from "@/components/opngw/status-page"

import { incidents, statusComponents } from "../page-kit"

/** The pieces on their own: the incident timeline and the subscribe form. */
export default function StatusPageIncidents() {
  return (
    <div className="grid w-full gap-6 lg:grid-cols-[1fr_20rem]">
      <StatusIncidents
        title="Incident history"
        incidents={incidents}
        components={statusComponents}
      />
      <StatusSubscribe onSubscribe={() => {}} className="self-start" />
    </div>
  )
}
