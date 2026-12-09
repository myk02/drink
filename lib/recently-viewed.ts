export const RECENTLY_VIEWED_MAX = 8

// Move an id to the front of the recently-viewed list, de-duplicating and
// capping the length. Most-recent-first, so index 0 is the last viewed.
export function pushRecentProduct(
  list: readonly string[],
  id: string,
  max: number = RECENTLY_VIEWED_MAX
): string[] {
  if (typeof id !== "string" || id.length === 0) return [...list]
  const cap = Math.max(1, Math.floor(max))
  const next = [id, ...list.filter((value) => value !== id)]
  return next.slice(0, cap)
}

// Validate untrusted localStorage data into a clean, de-duplicated, capped list.
export function parseRecentProducts(raw: unknown, max: number = RECENTLY_VIEWED_MAX): string[] {
  if (!Array.isArray(raw)) return []
  const cap = Math.max(1, Math.floor(max))
  const seen = new Set<string>()
  const out: string[] = []
  for (const value of raw) {
    if (typeof value !== "string" || value.length === 0 || seen.has(value)) continue
    seen.add(value)
    out.push(value)
    if (out.length >= cap) break
  }
  return out
}
