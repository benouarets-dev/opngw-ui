"use client"

import { UploadDropzone } from "@/components/opngw/upload-dropzone"

import { fakeTransport, presignedPut } from "./fake-transport"

/**
 * Direct upload to a bucket: `getUploadTarget` returns a presigned PUT URL per file (in a console
 * a Server Action), and every file shows its progress, can be canceled, retried or removed. The
 * transport is faked here, so nothing leaves the browser; a file named "flaky…" fails once.
 */
export default function UploadDropzonePresignedPut() {
  return (
    <UploadDropzone
      className="w-full max-w-lg"
      getUploadTarget={presignedPut}
      transport={fakeTransport}
      maxSize={25 * 1024 * 1024}
    />
  )
}
