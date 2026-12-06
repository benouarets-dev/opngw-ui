// A transport without network for the upload examples: it answers like a bucket (PUT/POST) or a
// tus server (POST creates, HEAD reports the offset, PATCH appends) and reports progress in small
// steps. A file whose name contains "flaky" fails halfway on its first attempt, so retry (and,
// with tus, resuming from the offset) can be tried out.
import type {
  UploadRequest,
  UploadResponse,
  UploadTarget,
  UploadTransport,
} from "@/components/opngw/upload-dropzone"

const offsets = new Map<string, number>()
const tusNames = new Map<string, string>()
const attempts = new Map<string, number>()
let uploads = 0

const sizeOf = (body: UploadRequest["body"]) =>
  body instanceof Blob
    ? body.size
    : body instanceof FormData
      ? [...body.values()].reduce(
          (sum, v) => sum + (v instanceof Blob ? v.size : String(v).length),
          0
        )
      : 0

const nameOf = (request: UploadRequest) => {
  if (request.body instanceof File) return request.body.name
  if (request.body instanceof FormData) {
    const file = [...request.body.values()].find((v) => v instanceof File)
    if (file instanceof File) return file.name
  }
  const path = new URL(request.url).pathname
  return tusNames.get(path) ?? decodeURIComponent(path)
}

/** Moves `total` bytes in steps, about 1.6 s per file; rejects when aborted. */
function stream(
  request: UploadRequest,
  total: number,
  failAt?: number
): Promise<number> {
  return new Promise((resolve, reject) => {
    let sent = 0
    const step = Math.max(1, Math.ceil(total / 16))
    const tick = setInterval(() => {
      if (request.signal.aborted) {
        clearInterval(tick)
        return reject(new DOMException("Aborted", "AbortError"))
      }
      sent = Math.min(total, sent + step)
      request.onProgress(sent, total)
      if (failAt !== undefined && sent >= failAt) {
        clearInterval(tick)
        return resolve(-sent)
      }
      if (sent >= total) {
        clearInterval(tick)
        resolve(sent)
      }
    }, 100)
  })
}

const reply = (status: number, headers: Record<string, string> = {}) =>
  ({ status, headers, body: "" }) satisfies UploadResponse

export const fakeTransport: UploadTransport = async (request) => {
  const name = nameOf(request)
  if (request.method === "POST" && request.headers["Upload-Length"]) {
    const location = `/tus/${++uploads}`
    offsets.set(location, 0)
    const meta = /filename ([^,]+)/.exec(
      request.headers["Upload-Metadata"] ?? ""
    )
    if (meta)
      tusNames.set(
        location,
        new TextDecoder().decode(
          Uint8Array.from(atob(meta[1]), (c) => c.charCodeAt(0))
        )
      )
    return reply(201, { location })
  }
  if (request.method === "HEAD") {
    const path = new URL(request.url).pathname
    return reply(200, { "upload-offset": String(offsets.get(path) ?? 0) })
  }
  const total = sizeOf(request.body)
  const tries = (attempts.get(name) ?? 0) + 1
  attempts.set(name, tries)
  const flaky = /flaky/i.test(name) && tries === 1
  const sent = await stream(request, total, flaky ? total / 2 : undefined)
  if (request.method === "PATCH") {
    const path = new URL(request.url).pathname
    const offset = Number(request.headers["Upload-Offset"]) + Math.abs(sent)
    offsets.set(path, offset)
    return sent < 0
      ? reply(500)
      : reply(204, { "upload-offset": String(offset) })
  }
  return sent < 0 ? reply(503) : reply(200, { etag: `"${tries}${total}"` })
}

/** A made-up presigned PUT URL per file, as a Server Action would return it. */
export function presignedPut(file: {
  name: string
  type: string
}): UploadTarget {
  return {
    url: `https://uploads.example.com/northwind/${encodeURIComponent(file.name)}?X-Amz-Signature=example`,
    method: "PUT",
    headers: { "Content-Type": file.type || "application/octet-stream" },
  }
}
