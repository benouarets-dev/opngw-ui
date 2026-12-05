// The areas of the site, in a module without server imports, so the client sidebar can use it.

/** The three areas of the site; each has its own sidebar. */
export type NavArea = "components" | "blocks" | "native"

/** The area a path belongs to. */
export function navArea(pathname: string): NavArea {
  if (pathname.startsWith("/docs/native")) return "native"
  if (pathname.startsWith("/blocks")) return "blocks"
  return "components"
}
