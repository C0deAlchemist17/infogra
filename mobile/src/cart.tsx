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

function isCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== 'object') return false
  const item = value as Partial<CartItem>
  return typeof item.productId === 'string'
    && typeof item.name === 'string'
    && typeof item.price === 'number'
    && Number.isFinite(item.price)
    && typeof item.quantity === 'number'
    && Number.isInteger(item.quantity)
    && item.quantity > 0
    && (item.image === undefined || typeof item.image === 'string')
    && (item.sku === undefined || typeof item.sku === 'string')
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return
        const parsed: unknown = JSON.parse(raw)
        if (!Array.isArray(parsed)) throw new Error('Saved cart data is not a list.')
        const restored = parsed.filter(isCartItem)
        if (restored.length !== parsed.length) {
          console.warn('Some invalid saved cart entries were skipped.')
        }
        setItems(restored)
      })
      .catch((error) => console.error('Unable to restore the saved cart.', error))
      .finally(() => setHydrated(true))
  }, [])

  useEffect(() => {
    if (hydrated) {
      AsyncStorage.setItem(KEY, JSON.stringify(items))
        .catch((error) => console.error('Unable to save the cart.', error))
    }
  }, [items, hydrated])

  const value = useMemo<CartCtx>(() => ({
    items,
    addItem: (p, qty = 1) => {
      const price = Number(p.price)
      if (!Number.isFinite(price)) return
      setItems((prev) => {
        const ex = prev.find((i) => i.productId === p.id)
        if (ex) return prev.map((i) => i.productId === p.id ? { ...i, quantity: i.quantity + qty } : i)
        return [...prev, { productId: p.id, name: p.name, price, image: p.images?.[0], sku: p.sku, quantity: qty }]
      })
    },
    removeItem: (id) => setItems((prev) => prev.filter((i) => i.productId !== id)),
    updateQty: (id, qty) => setItems((prev) => qty <= 0 ? prev.filter((i) => i.productId !== id) : prev.map((i) => i.productId === id ? { ...i, quantity: qty } : i)),
    clear: () => setItems([]),
    total: items.reduce((s, i) => s + i.price * i.quantity, 0),
    count: items.reduce((s, i) => s + i.quantity, 0),
  }), [items])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useCart() { return useContext(Ctx) }
