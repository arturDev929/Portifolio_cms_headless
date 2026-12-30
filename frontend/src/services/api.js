export const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:4000/api/v1'

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`)
  if (!response.ok) throw new Error(`API request failed: ${response.status}`)
  return response.json()
}
