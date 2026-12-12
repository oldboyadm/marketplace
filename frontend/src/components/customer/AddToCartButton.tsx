import { useCartStore } from '../../store/cart'
import type { Product } from '../../types/api'

export function AddToCartButton({ product }: { product: Product }) {
  const add = useCartStore((state) => state.add)
  const quantity = useCartStore((state) => state.items.find(({ id }) => id === product.id)?.quantity ?? 0)

  return (
    <button type="button" className="button button-primary" onClick={() => add(product)}>
      {quantity ? `Добавить ещё · ${quantity} в корзине` : 'В корзину'}
    </button>
  )
}
