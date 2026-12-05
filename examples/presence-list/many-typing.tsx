"use client"

import { PresenceList } from "@/components/opngw/presence-list"

const names = [
  "Ada Brandt",
  "Grace Holm",
  "Linus Peters",
  "Mara Jensen",
  "Tom Ruiz",
  "Ines Kowalski",
  "Kofi Mensah",
  "Yuki Tanaka",
  "Lea Fischer",
]

/** A busy room with German texts: three people typing and "+6" after three avatars. */
export default function PresenceListManyTyping() {
  return (
    <PresenceList
      max={3}
      members={names.map((name, i) => ({ name, typing: i % 3 === 1 }))}
      onlineLabel={(n) => `${n} online`}
      typingLabel={(typing) =>
        typing.length === 1
          ? `${typing[0]} schreibt…`
          : `${typing.slice(0, -1).join(", ")} und ${typing.at(-1)} schreiben…`
      }
    />
  )
}
