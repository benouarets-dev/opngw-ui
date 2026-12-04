"use client"

import { UploadDropzone } from "@/components/opngw/upload-dropzone"
import { done } from "@/examples/use-cases"

export default function UploadDropzoneDemo() {
  return (
    <UploadDropzone upload={done} className="w-full max-w-lg">
      <input type="hidden" name="folder" value="operations" />
    </UploadDropzone>
  )
}
