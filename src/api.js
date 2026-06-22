const API_BASE = 'https://berita-indo-api-next.vercel.app'

export function getEndpoint(category) {
  return `${API_BASE}/api/antara-news/${category}`
}

export async function getNews(category = 'terkini') {
  const response = await fetch(getEndpoint(category))
  const result = await response.json()

  return result.data || []
}