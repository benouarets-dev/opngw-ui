"use client"

import { CheckIcon } from "lucide-react"
import * as React from "react"

import { ProductTour } from "@/components/opngw/product-tour"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

const STEPS = [
  {
    id: "project",
    target: "#resume-project",
    placement: "bottom" as const,
    title: "Name your project",
    body: "The name shows up in the URL of every preview deployment.",
  },
  {
    id: "region",
    target: "#resume-region",
    placement: "bottom" as const,
    title: "Pick a region",
    body: "Close to your users keeps latency low. You can add more later.",
  },
  {
    id: "deploy",
    target: "#resume-deploy",
    placement: "top" as const,
    title: "Deploy",
    body: "The first build takes about a minute; later ones reuse the cache.",
  },
]

/** Controlled `step`: closing keeps the position, so the tour resumes where it stopped; `onFinish` marks the setup done and the labels are custom. */
export default function ProductTourResume() {
  const [open, setOpen] = React.useState(false)
  const [step, setStep] = React.useState(0)
  const [done, setDone] = React.useState(false)
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium">Project setup</span>
        {done ? (
          <Badge variant="secondary">
            <CheckIcon data-icon="inline-start" />
            Done
          </Badge>
        ) : (
          <Badge variant="outline">
            Step {step + 1} of {STEPS.length}
          </Badge>
        )}
      </div>
      <div className="flex flex-col gap-2 rounded-xl border p-3 text-sm">
        <div id="resume-project" className="rounded-md bg-muted px-3 py-2">
          acme-web
        </div>
        <div id="resume-region" className="rounded-md bg-muted px-3 py-2">
          Frankfurt (eu-central)
        </div>
        <Button id="resume-deploy" size="sm" className="self-end">
          Deploy
        </Button>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          onClick={() => {
            setDone(false)
            setOpen(true)
          }}
        >
          {step > 0 && !done ? "Resume the guide" : "Start the guide"}
        </Button>
        {(step > 0 || done) && (
          <Button
            variant="ghost"
            onClick={() => {
              setStep(0)
              setDone(false)
            }}
          >
            Reset
          </Button>
        )}
      </div>
      <ProductTour
        open={open}
        onOpenChange={setOpen}
        step={step}
        onStepChange={setStep}
        onFinish={() => {
          setDone(true)
          setStep(0)
        }}
        steps={STEPS}
        labels={{
          next: "Continue",
          done: "Finish setup",
          skip: "Later",
          progress: "Step {n} of {total}",
        }}
      />
    </div>
  )
}
