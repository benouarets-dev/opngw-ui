import { PresenceList } from "@/components/opngw/presence-list"

/** Six members, four avatars and "+2"; one is typing. */
export default function PresenceListDemo() {
  return (
    <PresenceList
      members={[
        { name: "Ada Brandt" },
        { name: "Grace Holm", typing: true },
        { name: "Linus Peters" },
        { name: "Mara Jensen" },
        { name: "Tom Ruiz" },
        { name: "Ines Kowalski" },
      ]}
      max={4}
    />
  )
}
