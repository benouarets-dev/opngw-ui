"use client"

import * as React from "react"

import {
  ImageLightbox,
  type LightboxImage,
} from "@/components/opngw/image-lightbox"

const IMAGES: LightboxImage[] = [
  ["lake", "Ein See unter den Gipfeln"],
  ["coast", "Klippen an der Küste"],
  ["night", "Hügel unter dem Nachthimmel"],
].map(([name, alt]) => ({
  src: `/examples/gallery/${name}.svg`,
  alt,
  width: 1200,
  height: 900,
}))

/**
 * Controlled (`index`, `onIndexChange`) with German labels and `loop`: the last image turns
 * to the first; three wide thumbnails in one row, and a button that opens the second image.
 */
export default function ImageLightboxControlledGerman() {
  const [index, setIndex] = React.useState<number | null>(null)
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <button
        type="button"
        className="text-sm underline underline-offset-4"
        onClick={() => setIndex(1)}
      >
        Zweites Bild öffnen
      </button>
      <ImageLightbox
        images={IMAGES}
        index={index}
        onIndexChange={setIndex}
        loop
        labels={{
          gallery: "Bilder",
          open: "{alt} öffnen",
          counter: "{index} von {count}",
          previous: "Vorheriges Bild",
          next: "Nächstes Bild",
          zoomIn: "Vergrößern",
          zoomOut: "Verkleinern",
          resetZoom: "Zoom zurücksetzen",
          download: "Herunterladen",
          close: "Schließen",
        }}
        className="grid w-full grid-cols-3 gap-2"
        thumbnailClassName="aspect-video"
      />
    </div>
  )
}
