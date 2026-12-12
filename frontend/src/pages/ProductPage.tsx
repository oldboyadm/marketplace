import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import { ProductImage } from '../components/customer/ProductImage'
import { AddToCartButton } from '../components/customer/AddToCartButton'
import { ApiError, getProduct } from '../services/api'

const priceFormatter = new Intl.NumberFormat('ru-RU')

export function ProductPage() {
  const { productId = '' } = useParams()
  const validId = /^[1-9]\d*$/.test(productId) && BigInt(productId) <= 9223372036854775807n
  const query = useQuery({
    queryKey: ['product', productId],
    queryFn: ({ signal }) => getProduct(productId, signal),
    enabled: validId,
    retry: false,
  })
  const product = query.data
  const notFound = !validId || (query.error instanceof ApiError && query.error.status === 404)

  return (
    <section className="product-detail">
      <Link className="button button-quiet" to="/customer">К каталогу</Link>
      {notFound ? <h1>Товар не найден</h1> : product ? (
        <article className="product-detail-card">
          <ProductImage src={product.photoUrl} name={product.name} />
          <div className="product-detail-info">
            {product.subcategory?.name && <span className="product-category">{product.subcategory.name}</span>}
            <h1>{product.name}</h1>
            <strong className="product-detail-price">{priceFormatter.format(product.price)} ₸</strong>
            {product.description && <p className="product-detail-description">{product.description}</p>}
            <div className="product-detail-action"><AddToCartButton product={product} /></div>
            <h2>Характеристики</h2>
            {product.characteristics?.length ? (
              <dl className="product-specs">
                {product.characteristics.map(({ id, characteristic, value }) => (
                  <div key={id}>
                    <dt>{characteristic.name}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            ) : <p className="muted-message">Характеристики пока не указаны.</p>}
          </div>
        </article>
      ) : query.isError ? (
        <div className="notice notice-error" role="alert">
          <span>Не удалось загрузить товар.</span>
          <button className="button button-quiet" onClick={() => void query.refetch()}>Повторить</button>
        </div>
      ) : <p className="muted-message" role="status">Загружаем товар…</p>}
    </section>
  )
}
