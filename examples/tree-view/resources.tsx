"use client"

import {
  BoxIcon,
  DatabaseIcon,
  GlobeIcon,
  HardDriveIcon,
  KeyRoundIcon,
} from "lucide-react"

import { TreeView } from "@/components/opngw/tree-view"

/** An uncontrolled resource tree with own icons, counts as meta and an empty folder. */
export default function TreeViewResources() {
  return (
    <TreeView
      label="Resources"
      defaultOpen={["shop"]}
      defaultSelected="shop-db"
      className="w-full max-w-xs"
      nodes={[
        {
          id: "shop",
          label: "shop",
          icon: BoxIcon,
          meta: 4,
          children: [
            {
              id: "shop-db",
              label: "orders",
              icon: DatabaseIcon,
              meta: "2.4 GB",
            },
            { id: "shop-bucket", label: "assets", icon: HardDriveIcon },
            { id: "shop-domain", label: "shop.example.com", icon: GlobeIcon },
            {
              id: "shop-secrets",
              label: "Secrets",
              icon: KeyRoundIcon,
              children: [],
            },
          ],
        },
        { id: "blog", label: "blog", icon: BoxIcon, meta: 1, children: [] },
      ]}
    />
  )
}
