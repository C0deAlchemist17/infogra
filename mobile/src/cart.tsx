import React, { createContext, useContext, useEffect, useMemo, useState, ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { Product } from './api'

export interface CartItem {
  productId: string
  name: string
  price: number
  image?: string
  sku?: string
  quantity: number
}

interface CartCtx {
  items: CartItem[]
  addItem: (p: Product, qty?: number) => void
  removeItem: (id: string) => void
  updateQty: (id: string, qty: number) => void
  clear: () => void
  total: number
  count: number
}

const Ctx = createContext<CartCtx>({ items: [], addItem: () => {}, removeItem: () => {}, updateQty: () => {}, clear: () => {}, total: 0, count: 0 })
const KEY = '@infogra_cart'

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => {
      try { if (raw) setItems(JSON.parse(raw)) } catch {}
      setHydrated(true)
    })
  }, [])

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(KEY, JSON.stringify(items)).catch(() => {})
  }, [items, hydrated])

  const value = useMemo<CartCtx>(() => ({
    items,
    addItem: (p, qty = 1) => setItems((prev) => {
      const ex = prev.find((i) => i.productId === p.id)
      if (ex) return prev.map((i) => i.productId === p.id ? { ...i, quantity: i.quantity + qty } : i)
      return [...prev, { productId: p.id, name: p.name, price: Number(p.price), image: p.images?.[0], sku: p.sku, quantity: qty }]
    }),
    removeItem: (id) => setItems((prev) => prev.filter((i) => i.productId !== id)),
    updateQty: (id, qty) => setItems((prev) => qty <= 0 ? prev.filter((i) => i.productId !== id) : prev.map((i) => i.productId === id ? { ...i, quantity: qty } : i)),
    clear: () => setItems([]),
    total: items.reduce((s, i) => s + i.price * i.quantity, 0),
    count: items.reduce((s, i) => s + i.quantity, 0),
  }), [items])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() { return useContext(Ctx) }
