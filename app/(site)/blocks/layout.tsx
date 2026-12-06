import { DocsSidebar } from "@/components/site/docs-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"

export default function BlocksLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SidebarProvider className="mx-auto min-h-0 max-w-screen-2xl items-start">
      <DocsSidebar />
      <main className="flex min-w-0 flex-1">{children}</main>
    </SidebarProvider>
  )
}
