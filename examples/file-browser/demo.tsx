import { FileBrowser } from "@/components/opngw/file-browser"
import { files, folders } from "@/examples/use-cases"

export default function FileBrowserDemo() {
  return (
    <FileBrowser
      className="w-full"
      path={[
        { name: "Documents", href: "#" },
        { name: "Operations", href: "#" },
      ]}
      folders={folders}
      files={files}
      selected="d1"
    />
  )
}
