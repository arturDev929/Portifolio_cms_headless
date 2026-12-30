const localApiUrl = 'http://127.0.0.1:4000/api/v1'
const productionApiUrl = 'https://arturback.viroslabs.com/api/v1'
const configuredApiUrl = import.meta.env.VITE_API_URL

function isLoopbackApiUrl(value) {
  if (!value) return false

  try {
    return ['localhost', '127.0.0.1', '[::1]'].includes(new URL(value).hostname)
  } catch {
    return false
  }
}

export const API_URL = import.meta.env.DEV
  ? configuredApiUrl || localApiUrl
  : configuredApiUrl && !isLoopbackApiUrl(configuredApiUrl)
    ? configuredApiUrl
    : productionApiUrl

export async function apiGet(path) {
  const response = await fetch(`${API_URL}${path}`)
  if (!response.ok) throw new Error(`API request failed: ${response.status}`)
  return response.json()
}
