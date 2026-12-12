import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../types/api'

type CartProduct = Pick<Product, 'id' | 'name' | 'price' | 'photoUrl'>
type CartItem = CartProduct & { quantity: number }

type CartState = {
  items: CartItem[]
  add: (product: CartProduct) => void
  changeQuantity: (id: number, change: 1 | -1) => void
  remove: (id: number) => void
}

export const useCartStore = create<CartState>()(persist((set) => ({
  items: [],
  add: ({ id, name, price, photoUrl }) => set(({ items }) => {
    const existing = items.find((item) => item.id === id)
    const item = { id, name, price, photoUrl, quantity: (existing?.quantity ?? 0) + 1 }
    return { items: existing ? items.map((entry) => entry.id === id ? item : entry) : [...items, item] }
  }),
  changeQuantity: (id, change) => set(({ items }) => ({
    items: items.map((item) => item.id === id
      ? { ...item, quantity: Math.max(1, item.quantity + change) }
      : item),
  })),
  remove: (id) => set(({ items }) => ({ items: items.filter((item) => item.id !== id) })),
}), {
  name: 'marketplace-cart',
  partialize: ({ items }) => ({ items }),
}))
