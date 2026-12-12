import { Link } from 'react-router'
import { useInfiniteQuery } from '@tanstack/react-query'
import { ArrowDown, LoaderCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { getProducts } from '../../services/api'
import type { Category, Product } from '../../types/api'
import { ProductImage } from './ProductImage'
import { AddToCartButton } from './AddToCartButton'

type Props = {
  categories: Category[]
  categoryId: number | null
  subcategoryId: number | null
}

const PAGE_SIZE = 12

function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <Link className="product-card-link" to={`/customer/products/${product.id}`} aria-label={product.name}>
        <ProductImage src={product.photoUrl} name={product.name} />
        <div className="product-info">
          <span className="product-category">{product.subcategory?.name ?? 'Без подкатегории'}</span>
          <h3 title={product.name}>{product.name}</h3>
          <p>{product.description}</p>
          <strong className="product-price">{new Intl.NumberFormat('ru-RU').format(product.price)} ₸</strong>
        </div>
      </Link>
      <div className="product-card-action"><AddToCartButton product={product} /></div>
    </article>
  )
}

export function CustomerContent({ categories, categoryId, subcategoryId }: Props) {
  const products = useInfiniteQuery({
    queryKey: ['products', categoryId, subcategoryId],
    initialPageParam: 0,
    queryFn: ({ pageParam }) => getProducts({ page: pageParam, size: PAGE_SIZE, categoryId, subcategoryId }),
    getNextPageParam: (lastPage, allPages) => lastPage.length === PAGE_SIZE ? allPages.length : undefined,
  })
  const visibleProducts = products.data?.pages.flat() ?? []
  const categoryName = categories.find((category) => category.id === categoryId)?.name

  return (
    <section
      className="category-results product-results"
      aria-label="Товары"
      data-category-id={categoryId ?? undefined}
      data-subcategory-id={subcategoryId ?? undefined}
    >
      {products.isPending ? <p className="muted-message" role="status">Загружаем товары…</p> : products.isError && visibleProducts.length === 0 ? (
        <div className="notice notice-error" role="alert"><span>{products.error.message}</span><Button variant="ghost" onClick={() => void products.refetch()}>Повторить</Button></div>
      ) : visibleProducts.length === 0 ? (
        <div className="empty-state"><span className="empty-icon" aria-hidden="true">▦</span><h2>{categoryId !== null || subcategoryId !== null ? 'В этой категории пока нет товаров' : 'Товары скоро появятся'}</h2><p>{categoryName ? `В категории «${categoryName}» пока нет товаров.` : subcategoryId !== null ? 'В выбранной подкатегории пока нет товаров.' : 'Сейчас каталог пуст.'}</p></div>
      ) : (
        <>
          <div className="product-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} />)}</div>
          {products.isFetchNextPageError ? <div className="notice notice-error" role="alert"><span>Не удалось загрузить следующую страницу: {products.error.message}</span></div> : null}
          {products.hasNextPage || products.isFetchNextPageError ? (
            <div className="product-load-more" aria-live="polite">
              <Button
                variant="outline"
                size="lg"
                className="button button-primary product-load-more-button"
                type="button"
                disabled={products.isFetchingNextPage}
                aria-busy={products.isFetchingNextPage}
                onClick={() => void products.fetchNextPage()}
              >
                {products.isFetchingNextPage ? <LoaderCircle className="product-load-more-spinner" aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
                {products.isFetchingNextPage ? 'Загружаем…' : products.isFetchNextPageError ? 'Повторить загрузку' : 'Показать ещё'}
              </Button>
            </div>
          ) : null}
        </>
      )}
    </section>
  )
}
