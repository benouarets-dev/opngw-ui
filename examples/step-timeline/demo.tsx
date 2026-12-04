import { StepTimeline } from "@/components/opngw/step-timeline"

/** An order's fulfilment workflow: a retried payment, a sleep before shipping. */
export default function StepTimelineDemo() {
  return (
    <StepTimeline
      label="Fulfilment"
      className="w-full max-w-md"
      steps={[
        {
          id: "placed",
          title: "Order placed",
          state: "done",
          time: "10:02:11",
        },
        {
          id: "reserve",
          title: "Stock reserved",
          state: "done",
          detail: "3 items from the warehouse",
          time: "10:02:12",
        },
        {
          id: "payment",
          title: "Payment captured",
          state: "done",
          detail: "The provider was busy and answered on the third attempt.",
          attempts: 3,
          time: "10:02:41",
        },
        {
          id: "pack",
          title: "Packing",
          state: "waiting",
          detail: "Sleeping until the next pickup at 10:05",
        },
        { id: "ship", title: "Shipped", state: "pending" },
        { id: "delivered", title: "Delivered", state: "pending" },
      ]}
    />
  )
}
