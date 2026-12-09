"use client"

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react"
import { createLocalStorageStore } from "@/lib/local-storage-store"
import { parseRecentProducts, pushRecentProduct, RECENTLY_VIEWED_MAX } from "@/lib/recently-viewed"

interface RecentlyViewedContextValue {
  ids: string[]
  hydrated: boolean
  track: (id: string) => void
  clear: () => void
}

const RecentlyViewedContext = createContext<RecentlyViewedContextValue | null>(null)
const STORAGE_KEY = "gigi-recently-viewed-v1"

const recentlyViewedStore = createLocalStorageStore<string[]>(
  STORAGE_KEY,
  (raw) => parseRecentProducts(raw),
  []
)

const emptySubscribe = () => () => {}

export function RecentlyViewedProvider({ children }: { children: React.ReactNode }) {
  const ids = useSyncExternalStore(
    recentlyViewedStore.subscribe,
    recentlyViewedStore.getSnapshot,
    recentlyViewedStore.getServerSnapshot
  )
  const hydrated = useSyncExternalStore(emptySubscribe, () => true, () => false)

  const track = useCallback((id: string) => {
    const current = recentlyViewedStore.get()
    if (current[0] === id) return
    recentlyViewedStore.set(pushRecentProduct(current, id, RECENTLY_VIEWED_MAX))
  }, [])

  const clear = useCallback(() => recentlyViewedStore.set([]), [])

  const value = useMemo(
    () => ({ ids, hydrated, track, clear }),
    [ids, hydrated, track, clear]
  )

  return <RecentlyViewedContext.Provider value={value}>{children}</RecentlyViewedContext.Provider>
}

export function useRecentlyViewed() {
  const ctx = useContext(RecentlyViewedContext)
  if (!ctx) throw new Error("useRecentlyViewed must be inside <RecentlyViewedProvider>")
  return ctx
}
