"use client"

import { useEffect, useMemo, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useQuery } from "convex/react"
import { api } from "@/convex/_generated/api"
import type { Doc } from "@/convex/_generated/dataModel"
import { ArrowLeft, Heart, ShoppingBag, Trash2, Zap } from "lucide-react"
import { toast } from "sonner"
import { ClientOnly } from "@/components/client-only"
import { AddToCartButton } from "@/components/cart-drawer"
import { RecentlyViewed } from "@/components/recently-viewed"
import { useWishlist } from "@/components/wishlist-provider"
import { useCart } from "@/components/cart-provider"
import { formatKes } from "@/lib/delivery"
import { getStockStatus } from "@/lib/shop-data"

type Product = Doc<"products">

export default function WishlistPage() {
  return (
    <ClientOnly
      fallback={
        <div className="min-h-screen bg-[#121212] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#AFFF00] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <WishlistContent />
    </ClientOnly>
  )
}

function WishlistContent() {
  const wishlist = useWishlist()
  const cart = useCart()
  const products = useQuery(api.products.getActive)

  const [loadTimedOut, setLoadTimedOut] = useState(false)
  useEffect(() => {
    if (products !== undefined) return
    const t = window.setTimeout(() => setLoadTimedOut(true), 15000)
    return () => window.clearTimeout(t)
  }, [products])

  const saved = useMemo(() => {
    if (!products || !wishlist.hydrated) return []
    return products.filter((p: Product) => wishlist.ids.has(p._id))
  }, [products, wishlist.hydrated, wishlist.ids])

  const addAll = () => {
    const available = saved.filter((p) => getStockStatus(p).tone !== "out")
    if (available.length === 0) {
      toast.error("Nothing in your wishlist is in stock right now")
      return
    }
    for (const p of available) {
      cart.addItem({
        productId: p._id,
        slug: p.slug,
        name: p.name,
        image: p.image,
        canCount: p.canCount,
        priceKes: p.priceKes,
        compareAtKes: p.compareAtKes,
        stock: p.stock,
      }, 1)
    }
    cart.openCart()
    toast.success(`Added ${available.length} item${available.length === 1 ? "" : "s"} to cart`)
  }

  const loading = products === undefined && !loadTimedOut
  const storeOffline = products === undefined && loadTimedOut

  return (
    <div className="min-h-screen bg-[#121212]">
      <div className="max-w-7xl mx-auto px-6 pt-24 pb-16 md:pt-28">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-white/40 font-mono text-xs mb-6">
          <Link href="/" className="hover:text-[#AFFF00] transition-colors">Home</Link>
          <span>/</span>
          <span className="text-white">Wishlist</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <Link href="/shop" className="inline-flex items-center gap-2 text-white/60 hover:text-[#AFFF00] font-mono text-sm mb-4 transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back to Shop
            </Link>
            <p className="font-mono text-[#AFFF00] text-xs tracking-widest">SAVED FOR LATER</p>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tighter mt-2 leading-[0.95] flex items-center gap-3">
              <Heart className="w-8 h-8 md:w-10 md:h-10 text-[#AFFF00] fill-[#AFFF00]" /> YOUR WISHLIST
            </h1>
            <p className="text-white/50 font-mono text-sm mt-3">
              {wishlist.hydrated ? `${saved.length} saved ${saved.length === 1 ? "item" : "items"}` : "Loading your wishlist…"}
            </p>
          </div>
          {wishlist.hydrated && saved.length > 0 && (
            <div className="flex gap-2">
              <button onClick={addAll} className="inline-flex items-center gap-2 bg-[#AFFF00] text-[#121212] px-4 py-2.5 font-bold text-sm hover:opacity-90 transition-opacity cursor-pointer">
                <ShoppingBag className="w-4 h-4" /> Add all to cart
              </button>
              <button
                onClick={() => { wishlist.clear(); toast.success("Wishlist cleared") }}
                className="inline-flex items-center gap-2 border border-white/15 text-white/70 px-4 py-2.5 font-mono text-sm hover:border-red-400/40 hover:text-red-300 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" /> Clear
              </button>
            </div>
          )}
        </div>

        {loading && (
          <div className="flex items-center justify-center py-20" role="status" aria-label="Loading wishlist">
            <div className="w-8 h-8 border-2 border-[#AFFF00] border-t-transparent rounded-full animate-spin" />
            <span className="sr-only">Loading…</span>
          </div>
        )}

        {storeOffline && (
          <div className="text-center py-16 bg-white/5 border border-red-500/30" role="alert">
            <Zap className="w-10 h-10 text-red-400 mx-auto mb-4" />
            <p className="text-white font-bold">Can&apos;t reach the store right now</p>
            <p className="text-white/40 font-mono text-sm mt-1 max-w-md mx-auto">Your wishlist is saved on this device. Check your connection and retry.</p>
            <button onClick={() => window.location.reload()} className="mt-4 bg-[#AFFF00] text-[#121212] font-bold text-sm px-4 py-2 hover:opacity-90 transition-opacity cursor-pointer">Retry</button>
          </div>
        )}

        {!loading && !storeOffline && wishlist.hydrated && saved.length === 0 && (
          <div className="text-center py-20 bg-white/5 border border-white/10">
            <Heart className="w-12 h-12 text-[#AFFF00]/40 mx-auto mb-4" />
            <p className="text-white font-bold text-lg">Your wishlist is empty</p>
            <p className="text-white/40 font-mono text-sm mt-1 max-w-md mx-auto">
              Tap the heart on any pack to save it here for later.
            </p>
            <Link href="/shop" className="inline-block mt-6 bg-[#AFFF00] text-[#121212] px-6 py-3 font-bold text-sm hover:opacity-90 transition-opacity">
              Browse the shop →
            </Link>
          </div>
        )}

        {!loading && !storeOffline && saved.length > 0 && (
          <div className="grid grid-cols-2 xl:grid-cols-3 gap-4 md:gap-6">
            {saved.map((p) => {
              const stock = getStockStatus(p)
              const discount = p.compareAtKes && p.compareAtKes > p.priceKes
                ? Math.round((1 - p.priceKes / p.compareAtKes) * 100)
                : null
              return (
                <div key={p._id} className="bg-white/5 border border-white/10 overflow-hidden flex flex-col group hover:border-[#AFFF00]/40 transition-colors">
                  <Link href={`/shop/${p.slug}`} className="relative aspect-square block overflow-hidden bg-white/[0.03]">
                    <Image src={p.image} alt={p.name} fill sizes="(max-width: 640px) 50vw, 400px" className="object-contain p-6 md:p-8 transition-transform duration-500 group-hover:scale-[1.04]" />
                    <div className="absolute top-3 left-3 flex flex-col gap-2">
                      {discount && <span className="bg-[#AFFF00] text-[#121212] font-black text-xs px-2 py-1">SAVE {discount}%</span>}
                    </div>
                    <span className="absolute top-3 right-3 bg-[#121212]/80 text-white/70 font-mono text-xs px-2 py-1 border border-white/10">{p.canCount} CANS</span>
                  </Link>
                  <div className="p-4 md:p-5 flex flex-col flex-1">
                    <Link href={`/shop/${p.slug}`} className="group/title">
                      <h3 className="text-white font-bold text-[15px] leading-snug group-hover/title:text-[#AFFF00] transition-colors">{p.name}</h3>
                    </Link>
                    <p className="text-white/50 font-mono text-xs mt-1.5 leading-relaxed line-clamp-2">{p.description}</p>
                    <div className="flex flex-wrap items-baseline gap-2 mt-3">
                      <span className="text-[#AFFF00] font-black text-lg whitespace-nowrap">{formatKes(p.priceKes)}</span>
                      {p.compareAtKes && <span className="text-white/30 font-mono text-xs line-through whitespace-nowrap">{formatKes(p.compareAtKes)}</span>}
                    </div>
                    <p className="text-white/40 font-mono text-[11px] mt-1">{stock.label}</p>
                    <div className="mt-auto pt-4 flex gap-2">
                      <div className="flex-1">
                        <AddToCartButton
                          product={{ _id: p._id, name: p.name, slug: p.slug, image: p.image, canCount: p.canCount, priceKes: p.priceKes, compareAtKes: p.compareAtKes, stock: p.stock }}
                          label={stock.tone === "out" ? "Out of stock" : "Add to cart"}
                          disabled={stock.tone === "out"}
                        />
                      </div>
                      <button
                        onClick={() => { wishlist.toggle(p._id); toast.success("Removed from wishlist") }}
                        className="px-3 py-3 bg-white/5 border border-white/10 text-white/60 hover:text-red-300 hover:border-red-400/40 transition-colors cursor-pointer"
                        aria-label={`Remove ${p.name} from wishlist`}
                        title="Remove from wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        <RecentlyViewed limit={4} />
      </div>
    </div>
  )
}
