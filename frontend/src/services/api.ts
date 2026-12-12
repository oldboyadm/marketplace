import type { AuthResponse, Category, Product, ProductDraft, SellerRegistration, Subcategory, User } from '../types/api'

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null) as { message?: string } | null
    throw new ApiError(body?.message || 'Не удалось выполнить запрос. Попробуйте ещё раз.', response.status)
  }

  return response.json() as Promise<T>
}

export const getCategories = () => request<Category[]>('/categories')
export const getSubcategories = (categoryId: string, signal: AbortSignal) =>
  request<Subcategory[]>(`/categories/${encodeURIComponent(categoryId)}/subcategories`, { signal })

export const createProduct = (draft: ProductDraft, apiKey: string) =>
  request<Product>('/products', {
    method: 'POST',
    headers: { Authorization: apiKey },
    body: JSON.stringify(draft),
  })
export const getProduct = (id: string, signal: AbortSignal) =>
  request<Product>(`/products/${encodeURIComponent(id)}`, { signal })

export type ProductPageParams = {
  page: number
  size: number
  categoryId?: number | null
  subcategoryId?: number | null
}

export const getProducts = ({ page, size, categoryId, subcategoryId }: ProductPageParams) => {
  const params = new URLSearchParams({ page: String(page), size: String(size) })
  if (subcategoryId !== null && subcategoryId !== undefined) {
    params.set('subcategoryId', String(subcategoryId))
  } else if (categoryId !== null && categoryId !== undefined) {
    params.set('categoryId', String(categoryId))
  }

  return request<Product[]>(`/products?${params.toString()}`)
}

export const login = (email: string, password: string) =>
  request<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ name: '', email, password }),
  })

export const loginSeller = (email: string, password: string) =>
  request<AuthResponse>('/sellers/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

export const register = (name: string, email: string, password: string) =>
  request<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })

export const registerSeller = (registration: SellerRegistration) =>
  request<AuthResponse>('/sellers/auth/register', {
    method: 'POST',
    body: JSON.stringify(registration),
  })

export const getCurrentUser = (apiKey: string) =>
  request<User>('/users/me', { headers: { Authorization: apiKey } })
