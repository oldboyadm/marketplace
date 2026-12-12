import { Link } from 'react-router'
import { ProductImage } from '../components/customer/ProductImage'
import { useCartStore } from '../store/cart'

const price = new Intl.NumberFormat('ru-RU')

export function CartPage() {
  const { items, changeQuantity, remove } = useCartStore()
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <section className="cart-page">
      <Link className="button button-quiet" to="/customer">К каталогу</Link>
      <h1>Корзина</h1>
      {items.length === 0 ? <p>Корзина пока пуста.</p> : <>
        <ul className="cart-items">
          {items.map((item) => (
            <li key={item.id} className="cart-item">
              <ProductImage src={item.photoUrl} name={item.name} />
              <div>
                <Link to={`/customer/products/${item.id}`}>{item.name}</Link>
                <p>{price.format(item.price)} ₸ за шт.</p>
                <button type="button" className="button button-quiet" onClick={() => remove(item.id)} aria-label={`Удалить ${item.name} из корзины`}>Удалить</button>
              </div>
              <div className="cart-quantity">
                <button type="button" className="button button-quiet" aria-label={`Уменьшить количество: ${item.name}`} disabled={item.quantity === 1} onClick={() => changeQuantity(item.id, -1)}>−</button>
                <span aria-live="polite">{item.quantity}</span>
                <button type="button" className="button button-quiet" aria-label={`Увеличить количество: ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button>
              </div>
              <strong>{price.format(item.price * item.quantity)} ₸</strong>
            </li>
          ))}
        </ul>
        <p className="cart-total" aria-live="polite">Итого <strong>{price.format(total)} ₸</strong></p>
      </>}
    </section>
  )
}
