"use client"

import * as React from "react"

import { JobCard, JobPipeline } from "@/components/opngw/job-card"
import type { JobStatus } from "@/components/opngw/trades"
import { jobs, resources } from "@/examples/trades"

/** Three jobs with status, priority, team and budget; the pipeline below is clickable. */
export default function JobCardDemo() {
  const [status, setStatus] = React.useState<JobStatus>("in-progress")
  return (
    <div className="grid w-full gap-6">
      <div className="grid gap-3 sm:grid-cols-3">
        {[jobs[0]!, jobs[2]!, jobs[10]!].map((job) => (
          <JobCard
            key={job.id}
            job={job}
            resources={resources}
            onOpen={() => {}}
          />
        ))}
      </div>
      <JobPipeline status={status} onChange={setStatus} />
    </div>
  )
}
