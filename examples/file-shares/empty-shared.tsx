"use client"

import * as React from "react"

import { FileShares } from "@/components/opngw/file-shares"
import { gwShares } from "@/examples/groupware"

/**
 * A read-only share someone else owns, opened on an empty folder: no quota and no WebDAV
 * address, only the breadcrumb and the empty state.
 */
export default function FileSharesEmptyShared() {
  const [share, setShare] = React.useState("acme")
  const name = gwShares.find((s) => s.id === share)?.name ?? share
  return (
    <FileShares
      shares={gwShares}
      current={share}
      onSelectShare={setShare}
      path={[
        { name, href: share },
        { name: "2027", href: `${share}/2027` },
      ]}
      folders={[]}
      files={[]}
      onNavigate={() => {}}
      className="h-[24rem] w-full rounded-xl border"
    />
  )
}
