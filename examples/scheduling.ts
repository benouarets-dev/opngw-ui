// Example data of the scheduling items (calendar, date pickers, event calendar): deterministic,
// so screenshots are stable. Every example passes `today` or `now` explicitly.
import type { CalendarEvent } from "@/components/opngw/event-calendar"

/** The fixed "current time" of the examples: Tuesday, 8 December 2026, 10:30. */
export const NOW = "2026-12-08T10:30"
export const TODAY = NOW.slice(0, 10)

export const team = {
  ada: { name: "Ada Byron", email: "ada@example.com" },
  grace: { name: "Grace Hopper", email: "grace@example.com" },
  alan: { name: "Alan Turing", email: "alan@example.com" },
  katherine: { name: "Katherine Johnson", email: "katherine@example.com" },
}

type Person = keyof typeof team

/** An event with the people taking part, for the team calendar's detail sheet. */
export interface TeamEvent extends CalendarEvent {
  attendees?: Person[]
}

const standups: TeamEvent[] = [
  "2026-12-07",
  "2026-12-08",
  "2026-12-09",
  "2026-12-10",
  "2026-12-11",
  "2026-12-14",
  "2026-12-15",
  "2026-12-16",
  "2026-12-17",
  "2026-12-18",
].map((day) => ({
  id: `standup-${day}`,
  title: "Daily stand-up",
  start: `${day}T09:30`,
  end: `${day}T09:45`,
  color: 3,
  location: "Video call",
  attendees: ["ada", "grace", "alan", "katherine"],
}))

export const events: TeamEvent[] = [
  {
    id: "planning-15",
    title: "Sprint 15 planning",
    start: "2026-12-04T13:00",
    end: "2026-12-04T15:00",
    color: 1,
    location: "Room Lovelace",
    description: "Pick the stories for sprint 15 and size the checkout rework.",
    attendees: ["ada", "grace", "alan", "katherine"],
  },
  {
    id: "sprint-15",
    title: "Sprint 15",
    start: "2026-12-07",
    end: "2026-12-18",
    color: 1,
    description: "Checkout rework, saved carts and the new order e-mails.",
  },
  ...standups,
  {
    id: "design-review",
    title: "Design review: saved carts",
    start: "2026-12-08T11:00",
    end: "2026-12-08T12:00",
    color: 4,
    location: "Room Hopper",
    description: "Walk through the saved-cart flows on mobile and desktop.",
    attendees: ["ada", "katherine"],
  },
  {
    id: "pairing",
    title: "Pairing: payment retries",
    start: "2026-12-08T11:30",
    end: "2026-12-08T13:00",
    color: 1,
    attendees: ["grace", "alan"],
  },
  {
    id: "one-on-one",
    title: "1:1 Grace / Alan",
    start: "2026-12-08T14:00",
    end: "2026-12-08T14:30",
    color: 5,
    attendees: ["grace", "alan"],
  },
  {
    id: "ada-ooo",
    title: "Ada out of office",
    start: "2026-12-09",
    end: "2026-12-11",
    color: 5,
    attendees: ["ada"],
  },
  {
    id: "customer-call",
    title: "Customer call: Northwind",
    start: "2026-12-09T16:00",
    end: "2026-12-09T17:00",
    color: 2,
    location: "Video call",
    description: "Bulk orders and invoices by e-mail.",
    attendees: ["katherine"],
  },
  {
    id: "freeze",
    title: "Release 4.2 code freeze",
    start: "2026-12-10",
    color: 2,
    description: "Only fixes for release blockers after this day.",
  },
  {
    id: "retro",
    title: "Incident retro: checkout 502s",
    start: "2026-12-10T10:00",
    end: "2026-12-10T11:30",
    color: 2,
    location: "Room Turing",
    attendees: ["grace", "alan", "katherine"],
  },
  {
    id: "deploy",
    title: "Deploy window 4.2",
    start: "2026-12-11T22:00",
    end: "2026-12-12T01:00",
    color: 4,
    description:
      "Production rollout of release 4.2 with the database migration.",
    attendees: ["alan"],
  },
  {
    id: "conference",
    title: "Frontend conference",
    start: "2026-12-14",
    end: "2026-12-16",
    color: 3,
    location: "Berlin",
    attendees: ["ada", "katherine"],
  },
  {
    id: "review-15",
    title: "Sprint 15 review",
    start: "2026-12-18T13:00",
    end: "2026-12-18T14:30",
    color: 1,
    location: "Room Lovelace",
    attendees: ["ada", "grace", "alan", "katherine"],
  },
  {
    id: "party",
    title: "Holiday party",
    start: "2026-12-18T18:00",
    end: "2026-12-18T22:00",
    color: 5,
    location: "Rooftop",
  },
  {
    id: "holidays",
    title: "Office closed",
    start: "2026-12-24",
    end: "2026-12-31",
    color: 4,
  },
]

/** Public holidays that cannot be booked in the date examples. */
export const holidays = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31"]

/** Saturdays and Sundays. */
export function isWeekend(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()
  return day === 0 || day === 6
}
