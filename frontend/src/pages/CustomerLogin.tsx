import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { ApiError, login, loginSeller } from '../services/api'
import { useAuthStore } from '../store/auth'
import { AuthError, AuthLayout } from './AuthPages'

export function CustomerLogin({ onSuccess, seller = false }: { onSuccess: () => void; seller?: boolean }) {
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = new FormData(event.currentTarget)
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    setError('')
    setPending(true)
    try {
      const session = await (seller ? loginSeller : login)(email, password)
      if (seller && (session.role !== 'SELLER' || !session.apiKey)) {
        setError('Сервер не подтвердил роль продавца. Проверьте, что запущена актуальная версия бэкенда.')
        return
      }
      setSession(session)
      onSuccess()
    } catch (cause) {
      setError(cause instanceof ApiError && cause.status === 401
        ? 'Проверьте email, пароль и тип аккаунта.'
        : cause instanceof Error ? cause.message : 'Не удалось войти. Попробуйте ещё раз.')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout title={seller ? 'Вход для продавцов' : 'С возвращением'} subtitle={seller ? 'Войдите в аккаунт продавца, чтобы создавать товары.' : 'Войдите, чтобы продолжить.'} footer={<>
      Нет аккаунта? <Link to={seller ? '/seller/register' : '/customer/register'}>Зарегистрироваться</Link>
      {seller && <p><Link to="/seller">В раздел продавца</Link></p>}
    </>}>
      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="login-email">Электронная почта</label>
        <input id="login-email" name="email" className="form-input" type="email" autoComplete="username" placeholder="name@example.com" required />
        <label className="field-label" htmlFor="login-password">Пароль</label>
        <input id="login-password" name="password" className="form-input" type="password" autoComplete="current-password" placeholder="Введите пароль" required />
        {error && <AuthError error={error} />}
        <button className="button button-primary form-submit" type="submit" disabled={pending}>{pending ? 'Входим…' : 'Войти'} <span aria-hidden="true">→</span></button>
      </form>
    </AuthLayout>
  )
}
