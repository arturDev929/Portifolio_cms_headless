import { API_URL } from './api.js'

export function readStoredToken() {
  try {
    return localStorage.getItem('portfolio-cms-token') || ''
  } catch {
    return ''
  }
}

export function storeToken(token) {
  try {
    localStorage.setItem('portfolio-cms-token', token)
  } catch {
    // Storage may be unavailable; the in-memory token still works.
  }
}

export function clearStoredToken() {
  try {
    localStorage.removeItem('portfolio-cms-token')
  } catch {
    // Ignore storage failures.
  }
}

export async function adminRequest(token, path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  if (response.status === 204) return null
  const body = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(body.error || `Pedido falhou (${response.status}).`)
    error.status = response.status
    throw error
  }
  return body
}
