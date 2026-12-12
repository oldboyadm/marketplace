import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { registerSeller } from '../services/api'
import { useAuthStore } from '../store/auth'
import { AuthError, AuthLayout } from './AuthPages'

const fields = [
  { name: 'name', label: 'Ваше имя', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Электронная почта', type: 'email', autoComplete: 'email' },
  { name: 'password', label: 'Пароль', type: 'password', autoComplete: 'new-password', minLength: 6 },
  { name: 'shopTitle', label: 'Название магазина', type: 'text', autoComplete: 'organization' },
  { name: 'address', label: 'Адрес магазина', type: 'text', autoComplete: 'street-address' },
  { name: 'phoneNumber', label: 'Телефон магазина', type: 'tel', autoComplete: 'tel' },
] as const

export function SellerRegister({ onSuccess }: { onSuccess: () => void }) {
  const setSession = useAuthStore((state) => state.setSession)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending) return

    const form = new FormData(event.currentTarget)
    const read = (name: string) => String(form.get(name) ?? '').trim()
    const registration = {
      name: read('name'),
      email: read('email'),
      password: String(form.get('password') ?? ''),
      shopTitle: read('shopTitle'),
      address: read('address'),
      phoneNumber: read('phoneNumber'),
    }
    if (Object.values(registration).some((value) => !value.trim())) {
      setError('Заполните все поля.')
      return
    }

    setError('')
    setPending(true)
    try {
      const session = await registerSeller(registration)
      setSession(session)
      onSuccess()
    } catch {
      setError('Не удалось зарегистрировать продавца. Проверьте данные и попробуйте ещё раз.')
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthLayout title="Регистрация продавца" subtitle="Укажите данные для входа и информацию о магазине." footer={<Link to="/seller">К разделу продавца</Link>}>
      <form className="auth-form" onSubmit={handleSubmit}>
        {fields.map(({ name, label, ...input }) => (
          <div key={name}>
            <label className="field-label" htmlFor={`seller-${name}`}>{label}</label>
            <input id={`seller-${name}`} className="form-input w-full" name={name} maxLength={255} required {...input} />
          </div>
        ))}
        {error && <AuthError error={error} />}
        <button className="button button-primary form-submit" type="submit" disabled={pending}>
          {pending ? 'Создаём магазин…' : 'Зарегистрироваться'}
        </button>
      </form>
    </AuthLayout>
  )
}
