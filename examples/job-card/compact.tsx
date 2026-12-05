import { JobCard } from "@/components/opngw/job-card"
import { jobs, resources } from "@/examples/trades"

/**
 * `compact` drops the address and the budget, for board columns and phones: a narrow column of
 * the open jobs, read-only because no `onOpen` is passed.
 */
export default function JobCardCompact() {
  return (
    <div className="grid w-full max-w-xs gap-2">
      {jobs.slice(0, 4).map((job) => (
        <JobCard key={job.id} job={job} resources={resources} compact />
      ))}
    </div>
  )
}
