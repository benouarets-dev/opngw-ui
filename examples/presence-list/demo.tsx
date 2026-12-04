import { PresenceList } from "@/components/opngw/presence-list"

export default function PresenceListDemo() {
  return (
    <PresenceList
      members={[
        { name: "Ada Byron" },
        { name: "Grace Hopper", typing: true },
        { name: "Linus Pauling" },
        { name: "Mara Jensen" },
        { name: "Tom Ruiz" },
        { name: "Ines Kowalski" },
      ]}
      max={4}
    />
  )
}
