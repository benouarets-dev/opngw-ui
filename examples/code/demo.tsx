"use client"

import { Code } from "@/components/opngw/code"

const MANIFEST = `version: 1
name: shop
components:
  web:
    kind: application
    preset: nextjs
    routes:
      - host: shop.example.com
        access: { public: true }`

export default function CodeDemo() {
  return (
    <div className="w-full max-w-xl">
      <Code value={MANIFEST} language="yaml" title="opngw.yaml" lineNumbers />
    </div>
  )
}
