import { useState, type FormEvent } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, Navigate } from 'react-router'
import { ApiError, createProduct, getCategories, getSubcategories } from '../services/api'
import { useAuthStore } from '../store/auth'
import type { Product } from '../types/api'

export function SellerProductCreate() {
  const user = useAuthStore((state) => state.user)
  const initialized = useAuthStore((state) => state.initialized)

  if (!initialized) return <p className="empty-state" role="status">Проверяем аккаунт…</p>
  if (user?.role !== 'SELLER' || !user.apiKey) {
    return <Navigate to="/seller/login" replace state={{ createProduct: true }} />
  }

  return <ProductForm key={user.id} apiKey={user.apiKey} />
}

function ProductForm({ apiKey }: { apiKey: string }) {
  const queryClient = useQueryClient()
  const [categoryId, setCategoryId] = useState('')
  const [subcategoryId, setSubcategoryId] = useState('')
  const [created, setCreated] = useState<Product | null>(null)
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const categories = useQuery({ queryKey: ['categories'], queryFn: getCategories })
  const subcategories = useQuery({
    queryKey: ['subcategories', categoryId],
    queryFn: ({ signal }) => getSubcategories(categoryId, signal),
    enabled: Boolean(categoryId),
  })
  const subcategory = subcategories.data?.find(({ id }) => String(id) === subcategoryId)
  const characteristics = subcategory?.characteristics ?? []

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!subcategory || pending) return

    const fields = new FormData(event.currentTarget)
    const read = (name: string) => String(fields.get(name) ?? '').trim()
    const name = read('name')
    const description = read('description')
    const photoUrl = read('photoUrl')
    const price = Number(read('price'))
    if (!name || !description || !/^https?:\/\//i.test(photoUrl) || !Number.isSafeInteger(price) || price <= 0) {
      setError('Заполните название и описание, укажите цену целым числом и ссылку на фото с http или https.')
      return
    }

    setPending(true)
    setError('')
    try {
      const product = await createProduct({
        name, description, photoUrl, price, subcategoryId: subcategory.id,
        characteristics: characteristics
          .map(({ id }) => ({ characteristicId: id, value: read(`characteristic-${id}`) }))
          .filter(({ value }) => value.length > 0),
      }, apiKey)
      setCreated(product)
      setCategoryId('')
      setSubcategoryId('')
      void queryClient.invalidateQueries({ queryKey: ['products'] })
    } catch (cause) {
      setError(cause instanceof ApiError && (cause.status === 401 || cause.status === 403)
        ? 'Войдите в аккаунт продавца и повторите попытку.'
        : 'Не удалось создать товар. Проверьте данные и попробуйте ещё раз.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="seller-product-page">
      <Link className="button button-quiet" to="/seller">В кабинет продавца</Link>
      <div className="seller-product-card">
        <h1>Создать товар</h1>
        {created ? <>
          <p role="status">Товар «{created.name}» опубликован.</p>
          <div className="seller-soon-actions">
            <Link className="button button-primary" to={`/customer/products/${created.id}`}>Открыть товар</Link>
            <button className="button button-quiet" onClick={() => setCreated(null)}>Создать ещё</button>
          </div>
        </> : (
          <form className="seller-product-form" onSubmit={submit}>
            <fieldset disabled={pending}>
              <label>Название<input className="form-input" name="name" maxLength={255} required /></label>
              <label>Описание<textarea className="form-input" name="description" rows={4} maxLength={1000} required /></label>
              <label>Ссылка на фото<input className="form-input" name="photoUrl" type="url" maxLength={1000} required /></label>
              <label>Цена в тенге<input className="form-input" name="price" type="number" min={1} max={Number.MAX_SAFE_INTEGER} step={1} required /></label>
            </fieldset>
            <fieldset disabled={pending}>
              <label>Категория
                <select className="form-input" value={categoryId} onChange={(event) => {
                  setCategoryId(event.target.value)
                  setSubcategoryId('')
                }} required>
                  <option value="">Выберите категорию</option>
                  {categories.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              {categories.isPending && <p role="status">Загружаем категории…</p>}
              {categories.isError && <button type="button" className="button button-quiet" onClick={() => void categories.refetch()}>Повторить загрузку категорий</button>}
              {categories.data?.length === 0 && <p>В каталоге пока нет категорий.</p>}
              <label>Подкатегория
                <select className="form-input" value={subcategoryId} onChange={(event) => setSubcategoryId(event.target.value)} disabled={!subcategories.data?.length} required>
                  <option value="">Выберите подкатегорию</option>
                  {subcategories.data?.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                </select>
              </label>
              {subcategories.isLoading && <p role="status">Загружаем подкатегории…</p>}
              {subcategories.isError && <button type="button" className="button button-quiet" onClick={() => void subcategories.refetch()}>Повторить загрузку подкатегорий</button>}
              {subcategories.data?.length === 0 && <p>В этой категории нет подкатегорий.</p>}
            </fieldset>
            {characteristics.length > 0 && (
              <fieldset key={subcategoryId} disabled={pending}>
                <legend>Характеристики</legend>
                {characteristics.map(({ id, name }) => (
                  <label key={id}>{name}<input className="form-input" name={`characteristic-${id}`} maxLength={255} /></label>
                ))}
              </fieldset>
            )}
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button button-primary" type="submit" disabled={pending || !subcategory}>
              {pending ? 'Публикуем…' : 'Опубликовать товар'}
            </button>
          </form>
        )}
      </div>
    </section>
  )
}
