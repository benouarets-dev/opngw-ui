import { FileBrowser } from "@/components/opngw/file-browser"

/** An empty folder. */
export default function FileBrowserEmpty() {
  return (
    <FileBrowser
      className="w-full"
      path={[{ name: "Documents", href: "#" }]}
      folders={[]}
      files={[]}
    />
  )
}
