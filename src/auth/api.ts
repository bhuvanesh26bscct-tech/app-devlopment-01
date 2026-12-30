import type { User } from './types'

const apiUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

async function request<T>(path: string, body?: unknown, method = 'POST'): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    credentials: 'include',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    const data = await response.json().catch(() => null) as { message?: string } | null
    throw new Error(data?.message || `Request failed (${response.status})`)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const authApi = {
  session: () => request<{ user: User }>('/auth/session', undefined, 'GET'),
  login: (email: string, password: string) => request<{ user: User }>('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) => request<{ user: User }>('/auth/register', { name, email, password }),
  forgotPassword: (email: string) => request<{ message: string }>('/auth/forgot-password', { email }),
  logout: () => request<void>('/auth/logout'),
}
