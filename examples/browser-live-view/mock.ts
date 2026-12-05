// An in-browser Live View server for the examples: a fake "shop" page drawn on a canvas and sent
// as base64 JPEG frames over a mock socket that speaks ADR-0130 L3. It reacts to navigate, mouse
// and touch clicks, typing and paste into the coupon field, wheel scrolling, tabs, back/forward,
// reload and resize. Scenarios script the connection states (connecting, reconnecting, ended,
// failed) for the states example.

import type {
  LiveViewClientMessage,
  LiveViewCloseReason,
  LiveViewMode,
  LiveViewServerMessage,
  LiveViewSocket,
  LiveViewTarget,
  LiveViewTransport,
} from "@/components/opngw/browser-live-view-client"

export type MockScenario =
  /** A normal session. */
  | "live"
  /** The socket opens but `hello` never comes. */
  | "connecting"
  /** Live for a moment, then the tunnel is lost (1011) and every reconnect is refused. */
  | "reconnecting"
  /** Live for a moment, then `closed` (BrowserIdle) and close 1000. */
  | "ended"
  /** A signed URL whose upgrade is refused (HTTP 410): the first connect fails. */
  | "expired"

export interface MockLiveViewOptions {
  scenario?: MockScenario
  /** Delay of each message in ms (default 25). */
  latency?: number
  /** For `reconnecting` and `ended`: how long the session is live first (default 2500 ms). */
  liveFor?: number
}

const SHOP = "https://shop.example/"
const DETAILS = "https://shop.example/details"

interface Tab {
  id: string
  history: string[]
  index: number
  loading: boolean
  scrollY: number
  hover: "button" | "link" | "input" | null
  cart: number
  coupon: string
  focused: boolean
  applied: string | null
}

interface Rect {
  x: number
  y: number
  w: number
  h: number
}

function inside(r: Rect, x: number, y: number) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
}

function titleOf(url: string) {
  if (url === SHOP) return "Example Shop"
  if (url === DETAILS) return "Mechanical keyboard · Example Shop"
  if (url === "about:blank") return "New tab"
  try {
    return new URL(url).hostname
  } catch {
    return url
  }
}

/** Where the shop page's parts are, in CSS px of the page (before scrolling). */
function shopLayout(width: number) {
  const mobile = width < 640
  const pad = mobile ? 20 : 48
  const image: Rect = mobile
    ? {
        x: pad,
        y: 96,
        w: width - pad * 2,
        h: Math.round((width - pad * 2) * 0.7),
      }
    : { x: pad, y: 112, w: Math.round(width * 0.4), h: 340 }
  const col = mobile ? pad : image.x + image.w + 40
  const top = mobile ? image.y + image.h + 28 : image.y
  const colW = mobile ? width - pad * 2 : Math.min(420, width - col - pad)
  return {
    mobile,
    pad,
    image,
    col,
    top,
    colW,
    button: { x: col, y: top + 128, w: Math.min(colW, 260), h: 48 },
    input: { x: col, y: top + 212, w: Math.min(colW, 260), h: 40 },
    link: { x: col, y: top + 300, w: 170, h: 24 },
    height: top + 900,
  }
}

function genericLayout() {
  return { link: { x: 48, y: 220, w: 160, h: 24 } as Rect, height: 800 }
}

/** The page height of a tab's URL at a width (for scrolling). */
function pageHeight(url: string, width: number) {
  if (url === SHOP) return shopLayout(width).height
  return genericLayout().height
}

function draw(
  ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D,
  tab: Tab,
  width: number,
  height: number
) {
  const url = tab.history[tab.index]
  const font = "ui-sans-serif, system-ui, sans-serif"
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, width, height)
  if (url === "about:blank") return
  ctx.save()
  ctx.translate(0, -tab.scrollY)
  // Header
  ctx.fillStyle = "#0f172a"
  ctx.fillRect(0, 0, width, 64)
  ctx.fillStyle = "#ffffff"
  ctx.font = `600 20px ${font}`
  ctx.textBaseline = "middle"
  ctx.fillText("Example Shop", 24, 32)
  ctx.font = `14px ${font}`
  const cart = `Cart (${tab.cart})`
  ctx.fillText(cart, width - 24 - ctx.measureText(cart).width, 32)

  if (url === SHOP) {
    const l = shopLayout(width)
    // Product image placeholder
    const g = ctx.createLinearGradient(
      l.image.x,
      l.image.y,
      l.image.x + l.image.w,
      l.image.y + l.image.h
    )
    g.addColorStop(0, "#e0e7ff")
    g.addColorStop(1, "#fae8ff")
    ctx.fillStyle = g
    ctx.fillRect(l.image.x, l.image.y, l.image.w, l.image.h)
    // A drawn keyboard: a case with four rows of keys.
    const kw = l.image.w * 0.7
    const kh = kw * 0.36
    const kx = l.image.x + (l.image.w - kw) / 2
    const ky = l.image.y + (l.image.h - kh) / 2
    ctx.fillStyle = "#334155"
    roundRect(ctx, { x: kx, y: ky, w: kw, h: kh }, 10)
    ctx.fill()
    const key = (kw - 24) / 14
    ctx.fillStyle = "#e2e8f0"
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 14 - (row === 3 ? 6 : 0); col++) {
        const wide = row === 3 && col === 3 ? 6 : 1
        const x = kx + 12 + (col + (row === 3 && col > 3 ? 5 : 0)) * key
        roundRect(
          ctx,
          {
            x: x + 2,
            y: ky + 12 + row * key + 2,
            w: key * wide - 4,
            h: key - 4,
          },
          3
        )
        ctx.fill()
      }
    }
    // Title and price
    ctx.fillStyle = "#0f172a"
    ctx.font = `700 ${l.mobile ? 26 : 32}px ${font}`
    ctx.fillText("Mechanical keyboard", l.col, l.top + 20)
    ctx.fillStyle = "#475569"
    ctx.font = `16px ${font}`
    ctx.fillText("75% layout · hot-swap · PBT keycaps", l.col, l.top + 60)
    ctx.fillStyle = "#0f172a"
    ctx.font = `600 22px ${font}`
    ctx.fillText("€ 129.00", l.col, l.top + 96)
    // Button
    const added = tab.cart > 0
    ctx.fillStyle = added
      ? tab.hover === "button"
        ? "#15803d"
        : "#16a34a"
      : tab.hover === "button"
        ? "#1d4ed8"
        : "#2563eb"
    roundRect(ctx, l.button, 10)
    ctx.fill()
    ctx.fillStyle = "#ffffff"
    ctx.font = `600 16px ${font}`
    ctx.textAlign = "center"
    ctx.fillText(
      added ? `Added to cart ✓ (${tab.cart})` : "Add to cart",
      l.button.x + l.button.w / 2,
      l.button.y + l.button.h / 2
    )
    ctx.textAlign = "left"
    // Coupon field
    ctx.fillStyle = "#475569"
    ctx.font = `13px ${font}`
    ctx.fillText("Coupon code (type, paste, Enter)", l.input.x, l.input.y - 14)
    ctx.fillStyle = "#ffffff"
    roundRect(ctx, l.input, 8)
    ctx.fill()
    ctx.lineWidth = tab.focused ? 2 : 1
    ctx.strokeStyle = tab.focused ? "#2563eb" : "#cbd5e1"
    ctx.stroke()
    ctx.fillStyle = tab.coupon ? "#0f172a" : "#94a3b8"
    ctx.font = `15px ${font}`
    const shown = tab.coupon || "SPRING25"
    ctx.fillText(shown, l.input.x + 12, l.input.y + l.input.h / 2)
    if (tab.focused) {
      const cx =
        l.input.x +
        12 +
        (tab.coupon ? ctx.measureText(tab.coupon).width + 1 : 0)
      ctx.fillStyle = "#0f172a"
      ctx.fillRect(cx, l.input.y + 10, 1.5, l.input.h - 20)
    }
    if (tab.applied) {
      ctx.fillStyle = "#16a34a"
      ctx.font = `14px ${font}`
      ctx.fillText(tab.applied, l.input.x, l.input.y + l.input.h + 20)
    }
    // Link
    ctx.fillStyle = tab.hover === "link" ? "#1d4ed8" : "#2563eb"
    ctx.font = `15px ${font}`
    ctx.fillText("Product details →", l.link.x, l.link.y + l.link.h / 2)
    ctx.fillRect(
      l.link.x,
      l.link.y + l.link.h - 2,
      ctx.measureText("Product details →").width,
      1
    )
    // Filler below the fold, so the wheel has something to scroll.
    ctx.fillStyle = "#f1f5f9"
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(l.pad, l.top + 420 + i * 110, width - l.pad * 2, 90)
    }
    ctx.fillStyle = "#64748b"
    ctx.font = `14px ${font}`
    ;[
      "Free shipping over € 50",
      "30-day returns",
      "Two-year warranty",
      "Made in small batches",
    ].forEach((t, i) => ctx.fillText(t, l.pad + 20, l.top + 465 + i * 110))
  } else {
    const l = genericLayout()
    ctx.fillStyle = "#0f172a"
    ctx.font = `700 28px ${font}`
    ctx.fillText(
      url === DETAILS ? "Mechanical keyboard: details" : titleOf(url),
      48,
      120
    )
    ctx.fillStyle = "#475569"
    ctx.font = `15px ${font}`
    ctx.fillText(
      url === DETAILS
        ? "Gasket mount, south-facing LEDs, USB-C, 1.3 kg aluminium case."
        : `This mock draws every other address as a placeholder: ${url}`,
      48,
      168
    )
    ctx.fillStyle = tab.hover === "link" ? "#1d4ed8" : "#2563eb"
    ctx.fillText("← Back to the shop", l.link.x, l.link.y + l.link.h / 2)
  }
  ctx.restore()
}

function roundRect(
  ctx: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D,
  r: Rect,
  radius: number
) {
  ctx.beginPath()
  ctx.roundRect(r.x, r.y, r.w, r.h, radius)
}

async function toBase64(blob: Blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ""
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary)
}

async function encode(
  width: number,
  height: number,
  scale: number,
  quality: number,
  tab: Tab
) {
  const w = Math.max(1, Math.round(width * scale))
  const h = Math.max(1, Math.round(height * scale))
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(w, h)
    const ctx = canvas.getContext("2d")!
    ctx.scale(scale, scale)
    draw(ctx, tab, width, height)
    return toBase64(
      await canvas.convertToBlob({ type: "image/jpeg", quality: quality / 100 })
    )
  }
  const canvas = document.createElement("canvas")
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext("2d")!
  ctx.scale(scale, scale)
  draw(ctx, tab, width, height)
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("toBlob"))),
      "image/jpeg",
      quality / 100
    )
  )
  return toBase64(blob)
}

/**
 * A mock Live View server. `transport` goes to `BrowserLiveView`; the session (tabs, cart,
 * history) survives reconnects. The mode comes from the URL's `mode` query parameter.
 */
export function createMockLiveView(options: MockLiveViewOptions = {}) {
  const scenario = options.scenario ?? "live"
  const latency = options.latency ?? 25
  const liveFor = options.liveFor ?? 2500
  const sessionId = "4f1c2a9e-7b1d-4c55-9a51-3d2e8f6b0c11"
  let nextTab = 1
  const newTab = (url = SHOP): Tab => ({
    id: `T${String(nextTab++).padStart(2, "0")}`,
    history: [url],
    index: 0,
    loading: false,
    scrollY: 0,
    hover: null,
    cart: 0,
    coupon: "",
    focused: false,
    applied: null,
  })
  const tabs: Tab[] = [newTab(SHOP), newTab(DETAILS)]
  let viewport = { width: 1280, height: 800, mobile: false }
  // Set once the scripted drop happened; later connects are refused (React's dev mode may
  // connect twice on mount, so connects are not counted).
  let dropped = false
  let ended = false

  const transport: LiveViewTransport = (url) => {
    const mode: LiveViewMode =
      new URL(url, "http://x").searchParams.get("mode") === "view"
        ? "view"
        : "interactive"
    return openSocket(mode)
  }

  function openSocket(mode: LiveViewMode): LiveViewSocket {
    const timers = new Set<ReturnType<typeof setTimeout>>()
    let open = true
    let current = tabs[0]?.id ?? ""
    let max = { width: 1280, height: 800 }
    let quality = 60
    let inFlight = 0
    let dirty = false
    let rendering = false
    let seq = 0
    const later = (fn: () => void, ms = latency) => {
      const t = setTimeout(() => {
        timers.delete(t)
        if (open) fn()
      }, ms)
      timers.add(t)
    }
    const socket: LiveViewSocket = {
      onopen: null,
      onmessage: null,
      onclose: null,
      onerror: null,
      send(data) {
        if (!open) return
        later(() => receive(JSON.parse(data) as LiveViewClientMessage))
      },
      close(code = 1000, reason = "") {
        shut(code, reason, false)
      },
    }
    const shut = (code: number, reason: string, notify = true) => {
      if (!open) return
      open = false
      timers.forEach(clearTimeout)
      timers.clear()
      if (notify) setTimeout(() => socket.onclose?.({ code, reason }), latency)
    }
    const send = (message: LiveViewServerMessage) =>
      later(() => socket.onmessage?.({ data: JSON.stringify(message) }))
    const tab = () => tabs.find((t) => t.id === current)
    const targetList = (): LiveViewTarget[] =>
      tabs.map((t) => ({
        targetId: t.id,
        type: "page",
        url: t.history[t.index],
        title: titleOf(t.history[t.index]),
        attached: true,
      }))
    const sendPage = (t: Tab | undefined = tab()) => {
      if (!t) return
      send({
        type: "page",
        targetId: t.id,
        url: t.history[t.index],
        title: titleOf(t.history[t.index]),
        loading: t.loading,
        canGoBack: t.index > 0,
        canGoForward: t.index < t.history.length - 1,
      })
    }
    const render = async () => {
      const t = tab()
      if (!t || !open) return
      if (rendering || inFlight >= 2) {
        dirty = true
        return
      }
      rendering = true
      dirty = false
      const scale = Math.min(
        1,
        max.width / viewport.width,
        max.height / viewport.height
      )
      try {
        const data = await encode(
          viewport.width,
          viewport.height,
          scale,
          quality,
          t
        )
        if (!open) return
        inFlight += 1
        seq += 1
        send({
          type: "frame",
          seq,
          data,
          metadata: {
            deviceWidth: viewport.width,
            deviceHeight: viewport.height,
            pageScaleFactor: 1,
            offsetTop: 0,
            scrollOffsetX: 0,
            scrollOffsetY: t.scrollY,
            timestamp: Date.now() / 1000,
          },
        })
      } finally {
        rendering = false
        if (dirty) void render()
      }
    }
    const navigate = (t: Tab, url: string, push = true) => {
      if (push) {
        t.history = [...t.history.slice(0, t.index + 1), url]
        t.index = t.history.length - 1
      }
      t.loading = true
      t.scrollY = 0
      t.hover = null
      t.focused = false
      sendPage(t)
      send({ type: "targets", targets: targetList() })
      later(() => {
        t.loading = false
        sendPage(t)
        if (t.id === current) void render()
      }, 350)
    }
    const click = (x: number, y: number) => {
      const t = tab()
      if (!t) return
      const url = t.history[t.index]
      const py = y + t.scrollY
      if (url === SHOP) {
        const l = shopLayout(viewport.width)
        t.focused = inside(l.input, x, py)
        if (inside(l.button, x, py)) t.cart += 1
        else if (inside(l.link, x, py)) return navigate(t, DETAILS)
      } else if (url !== "about:blank" && inside(genericLayout().link, x, py)) {
        return navigate(t, SHOP)
      }
      void render()
    }
    const hover = (x: number, y: number) => {
      const t = tab()
      if (!t) return
      const url = t.history[t.index]
      const py = y + t.scrollY
      let next: Tab["hover"] = null
      if (url === SHOP) {
        const l = shopLayout(viewport.width)
        next = inside(l.button, x, py)
          ? "button"
          : inside(l.link, x, py)
            ? "link"
            : inside(l.input, x, py)
              ? "input"
              : null
      } else if (url !== "about:blank" && inside(genericLayout().link, x, py)) {
        next = "link"
      }
      if (next !== t.hover) {
        t.hover = next
        void render()
      }
    }
    const type = (text: string) => {
      const t = tab()
      if (!t || !t.focused) return
      t.coupon = (t.coupon + text).slice(0, 24).toUpperCase()
      t.applied = null
      void render()
    }

    const receive = (m: LiveViewClientMessage) => {
      const interactiveOnly = !["ack", "configure", "selectTarget"].includes(
        m.type
      )
      if (interactiveOnly && mode === "view") {
        send({
          type: "error",
          code: "read_only",
          message: "This Live View is read-only.",
        })
        return
      }
      const t = tab()
      switch (m.type) {
        case "ack":
          // Acks are cumulative: everything up to m.seq is done.
          inFlight = Math.max(0, seq - m.seq)
          if (dirty) void render()
          return
        case "configure":
          max = { width: m.maxWidth, height: m.maxHeight }
          quality = m.quality
          void render()
          return
        case "selectTarget":
          if (!tabs.some((x) => x.id === m.targetId)) {
            send({
              type: "error",
              code: "target_not_found",
              message: `No target ${m.targetId}.`,
            })
            return
          }
          current = m.targetId
          sendPage()
          void render()
          return
        case "mouse":
          if (m.event === "mouseMoved") hover(m.x, m.y)
          else if (m.event === "mousePressed" && m.button === "left")
            click(m.x, m.y)
          else if (m.event === "mouseWheel" && t) {
            const maxScroll = Math.max(
              0,
              pageHeight(t.history[t.index], viewport.width) - viewport.height
            )
            t.scrollY = Math.min(maxScroll, Math.max(0, t.scrollY + m.deltaY))
            void render()
          }
          return
        case "touch":
          if (m.event === "touchStart" && m.points.length === 1)
            click(m.points[0].x, m.points[0].y)
          return
        case "key":
          if (!t || !t.focused) return
          if (m.event === "char" && m.text === "\r") {
            t.applied = t.coupon
              ? `Code ${t.coupon} applied: −25 %`
              : "Enter a code first"
            void render()
          } else if (m.event === "char") {
            type(m.text)
          } else if (m.event === "keyDown" && m.key === "Backspace") {
            t.coupon = t.coupon.slice(0, -1)
            void render()
          }
          return
        case "insertText":
          type(m.text)
          return
        case "resize":
          viewport = { width: m.width, height: m.height, mobile: m.mobile }
          void render()
          return
        case "navigate":
          if (t) navigate(t, m.url)
          return
        case "back":
          if (t && t.index > 0) {
            t.index -= 1
            navigate(t, t.history[t.index], false)
          }
          return
        case "forward":
          if (t && t.index < t.history.length - 1) {
            t.index += 1
            navigate(t, t.history[t.index], false)
          }
          return
        case "reload":
          if (t) navigate(t, t.history[t.index], false)
          return
        case "stop":
          if (t) {
            t.loading = false
            sendPage(t)
          }
          return
        case "newTarget": {
          const created = newTab(m.url ?? "about:blank")
          tabs.push(created)
          send({ type: "targets", targets: targetList() })
          sendPage(created)
          return
        }
        case "closeTarget": {
          const i = tabs.findIndex((x) => x.id === m.targetId)
          if (i < 0) return
          tabs.splice(i, 1)
          if (!tabs.length) {
            ended = true
            send({ type: "closed", reason: "TargetClosed" })
            later(() => shut(1000, "closed"), latency * 2)
            return
          }
          if (current === m.targetId) current = tabs[Math.max(0, i - 1)].id
          send({ type: "targets", targets: targetList() })
          return
        }
      }
    }

    const hello = () => {
      send({
        type: "hello",
        protocol: 1,
        sessionId,
        mode,
        targetId: current,
        targets: targetList(),
      })
      for (const t of tabs) sendPage(t)
    }

    const end = (reason: LiveViewCloseReason) => {
      ended = true
      send({ type: "closed", reason })
      later(() => shut(1000, "closed"), latency * 2)
    }

    // Scripted connection behaviour.
    if (ended) {
      later(() => shut(4404, "session gone"))
    } else if (scenario === "expired") {
      // HTTP 410 before the upgrade: the browser reports a close without an open.
      later(() => shut(1006, ""), 300)
    } else if (scenario === "reconnecting" && dropped) {
      later(() => shut(1006, ""), 300)
    } else {
      later(() => {
        socket.onopen?.({})
        if (scenario === "connecting") return
        hello()
        if (scenario === "reconnecting")
          later(() => {
            dropped = true
            shut(1011, "tunnel lost")
          }, liveFor)
        if (scenario === "ended") later(() => end("BrowserIdle"), liveFor)
      }, 200)
    }
    return socket
  }

  return { transport }
}
