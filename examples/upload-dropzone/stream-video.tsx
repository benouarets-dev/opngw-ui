"use client"

import { UploadDropzone } from "@/components/opngw/upload-dropzone"
import { done } from "@/examples/server-actions"

import { fakeTransport } from "./fake-transport"

/**
 * A Stream-like video upload: resumable tus chunks of 5 MB to a direct-upload endpoint, uploads
 * start on choosing, and `onComplete` (a Server Action in a console) registers the videos once all
 * are uploaded. A retry resumes from the server's `Upload-Offset`.
 */
export default function UploadDropzoneStreamVideo() {
  return (
    <UploadDropzone
      className="w-full max-w-lg"
      uploadUrl="https://stream.example.com/v1/uploads"
      chunkSize={5 * 1024 * 1024}
      transport={fakeTransport}
      accept="video/*"
      maxFiles={3}
      autoStart
      onComplete={done}
      labels={{
        title: "Drop videos here",
        hint: "MP4, MOV or WebM; up to 3 videos of 2 GB.",
        choose: "Choose videos",
        completing: "Registering videos…",
      }}
    />
  )
}
