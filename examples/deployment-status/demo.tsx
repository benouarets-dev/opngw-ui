import {
  DeploymentBadge,
  DeploymentDot,
} from "@/components/opngw/deployment-status"

/** Every status as a badge (in progress pulses) and as a dot for dense lists. */
export default function DeploymentStatusDemo() {
  return (
    <div className="flex flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <DeploymentBadge status="succeeded" label="Succeeded" />
        <DeploymentBadge status="rolling_out" label="Rolling out" />
        <DeploymentBadge status="failed" label="Failed" />
        <DeploymentBadge status="superseded" label="Superseded" />
        <DeploymentBadge status={null} label="Not deployed" />
      </div>
      <div className="flex items-center gap-3">
        <DeploymentDot status="succeeded" label="Succeeded" />
        <DeploymentDot status="building" label="Building" />
        <DeploymentDot status="failed" label="Failed" />
      </div>
    </div>
  )
}
