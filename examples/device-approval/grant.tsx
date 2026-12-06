import { DeviceApproval } from "@/components/opngw/device-approval"
import { done } from "@/examples/server-actions"

/**
 * Grant details as a Server Component renders them: the requesting device, the application, the
 * environment, the resources and the scopes above Approve and Deny (bound Server Actions).
 */
export default function DeviceApprovalGrant() {
  return (
    <DeviceApproval
      className="w-full"
      code="KQTZ-4RNB"
      client="opngw command line tool 2.4.1"
      device="MacBook Pro · macOS 15 · 203.0.113.24"
      application="shop"
      environment="production"
      resources={["shop-api", "shop-worker", "orders-db"]}
      scopes={[
        {
          name: "deployments:write",
          description: "Create and roll back deployments",
        },
        { name: "logs:read", description: "Read logs and traces" },
      ]}
      requested="Dec 5, 2026, 11:58 AM"
      expires="Dec 5, 2026, 12:13 PM"
      approve={done}
      deny={done}
    />
  )
}
