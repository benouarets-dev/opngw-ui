"use client"

import { PermissionMatrix } from "@/components/opngw/permission-matrix"
import { grants, permissionGroups, roles } from "@/examples/gaps"

export default function PermissionMatrixDemo() {
  return (
    <PermissionMatrix
      roles={roles}
      groups={permissionGroups}
      defaultValue={grants}
      className="w-full"
    />
  )
}
