import { Link, useLocation } from 'react-router'
import { useAuthStore } from '../store/auth'

export function SellerDashboard() {
  const registered = useLocation().state?.registered === true
  const isSeller = useAuthStore((state) => state.user?.role === 'SELLER')

  return (
    <section className="seller-soon">
      <span className="seller-soon-icon" aria-hidden="true">✦</span>
      <span className="eyebrow">РАЗДЕЛ ПРОДАВЦА</span>
      <h1>Кабинет продавца</h1>
      {registered && isSeller && <p role="status">Аккаунт продавца и магазин созданы.</p>}
      <div className="seller-soon-actions">
        <Link className="button button-primary" to="/seller/products/new">Создать товар</Link>
        {!isSeller && <>
          <Link className="button button-quiet" to="/seller/login">Войти как продавец</Link>
          <Link className="button button-quiet" to="/seller/register">Регистрация продавца</Link>
        </>}
        <Link className="button button-quiet" to="/">На главную</Link>
      </div>
    </section>
  )
}
