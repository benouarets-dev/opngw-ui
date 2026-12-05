"use client"

import { CrmImport } from "@/components/opngw/crm-import"
import { COMPANIES, COMPANY_PROPERTIES } from "@/examples/crm"

const SAMPLE = {
  name: "accounts.csv",
  text: "Company;Domain;Employees;City\nNorthwind Analytics;northwindanalytics.example;650;Berlin\nGlasshouse Media;glasshouse.example;45;Leipzig\nOrbit Freight;orbitfreight.example;1.200;Hamburg\n",
}

/** Companies with a semicolon-separated file, the stepper as a sidebar, deduped by domain. */
export default function CrmImportSidebar() {
  return (
    <CrmImport
      className="w-full"
      layout="sidebar"
      objectName="companies"
      properties={COMPANY_PROPERTIES.map((p) => ({
        ...p,
        required: p.key === "name",
      }))}
      dedupeKeys={[{ key: "domain", label: "Company domain" }]}
      existing={COMPANIES.map((c) => ({ domain: `https://${c.domain}` }))}
      sample={SAMPLE}
      locale="de-DE"
      onImport={(req) => ({
        created: req.records.length,
        updated: 0,
        skipped: 0,
        errors: [],
      })}
    />
  )
}
