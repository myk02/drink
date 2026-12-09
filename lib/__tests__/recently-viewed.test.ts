import { describe, expect, it } from "vitest"
import { parseRecentProducts, pushRecentProduct, RECENTLY_VIEWED_MAX } from "../recently-viewed"

describe("recently viewed", () => {
  it("moves an id to the front and de-duplicates", () => {
    expect(pushRecentProduct(["a", "b", "c"], "b")).toEqual(["b", "a", "c"])
    expect(pushRecentProduct(["a", "b", "c"], "d")).toEqual(["d", "a", "b", "c"])
  })

  it("caps the list at the requested size", () => {
    const list = pushRecentProduct(["a", "b", "c"], "d", 3)
    expect(list).toEqual(["d", "a", "b"])
  })

  it("ignores empty ids", () => {
    expect(pushRecentProduct(["a"], "")).toEqual(["a"])
  })

  it("parses untrusted data, dropping non-strings, duplicates and overflow", () => {
    const raw = ["a", 2, "a", null, "b", "c", "d"]
    expect(parseRecentProducts(raw, 3)).toEqual(["a", "b", "c"])
  })

  it("returns an empty array for non-array input", () => {
    expect(parseRecentProducts("nope")).toEqual([])
    expect(parseRecentProducts(undefined)).toEqual([])
  })

  it("uses the default cap", () => {
    const raw = Array.from({ length: RECENTLY_VIEWED_MAX + 5 }, (_, i) => `p${i}`)
    expect(parseRecentProducts(raw)).toHaveLength(RECENTLY_VIEWED_MAX)
  })
})
