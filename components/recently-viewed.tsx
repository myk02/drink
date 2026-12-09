"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "convex/react"
import { History } from "lucide-react"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { formatKes } from "@/lib/delivery"
import { useRecentlyViewed } from "@/components/recently-viewed-provider"

type Product = Doc<"products">

export function RecentlyViewed({ excludeId, limit = 4 }: { excludeId?: string; limit?: number }) {
  const { ids, hydrated } = useRecentlyViewed()
  const products = useQuery(api.products.getActive)

  if (!hydrated || !products) return null

  const byId = new Map<string, Product>(products.map((p: Product): [string, Product] => [p._id, p]))
  const items = ids
    .filter((id) => id !== excludeId)
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p))
    .slice(0, limit)

  if (items.length === 0) return null

  return (
    <section aria-label="Recently viewed products" className="mt-12">
      <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
        <History className="w-4 h-4 text-[#AFFF00]" /> Recently viewed
      </h2>
      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {items.map((p) => (
          <Link
            key={p._id}
            href={`/shop/${p.slug}`}
            className="bg-white/5 border border-white/10 p-3 flex gap-3 hover:border-[#AFFF00]/30 transition-colors group"
          >
            <div className="relative w-12 h-12 bg-white/[0.03] shrink-0 overflow-hidden">
              <Image src={p.image} alt={p.name} fill sizes="48px" className="object-contain p-1" />
            </div>
            <div className="min-w-0">
              <p className="text-white font-bold text-xs leading-tight group-hover:text-[#AFFF00] line-clamp-2">{p.name}</p>
              <p className="text-[#AFFF00] font-mono text-xs mt-1">{formatKes(p.priceKes)}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  )
}
