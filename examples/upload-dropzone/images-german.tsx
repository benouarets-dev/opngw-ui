"use client"

import { UploadDropzone } from "@/components/opngw/upload-dropzone"
import { done } from "@/examples/use-cases"

/** Only images and at most three files, with German labels, e.g. for product photos. */
export default function UploadDropzoneImagesGerman() {
  return (
    <UploadDropzone
      upload={done}
      accept="image/*"
      maxFiles={3}
      labels={{
        title: "Fotos hierher ziehen",
        hint: "oder auswählen; bis zu 3 Bilder.",
        choose: "Bilder auswählen",
        upload: "Hochladen",
        uploading: "Wird hochgeladen…",
        uploaded: "Hochgeladen",
        remove: "Entfernen",
      }}
      className="w-full max-w-lg"
    />
  )
}
