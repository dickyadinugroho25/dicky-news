export function readingTime(text = '') {
  const words = text.split(' ').length
  return Math.max(1, Math.ceil(words / 120))
}

export function formatDate(date) {
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}

export function safeNews(news) {
  return JSON.stringify(news)
    .replace(/'/g, '&apos;')
    .replace(/"/g, '&quot;')
}

export function checkDate(dateString, type) {
  if (type === 'all') return true

  const newsDate = new Date(dateString)
  const today = new Date()
  const diffDays = (today - newsDate) / (1000 * 60 * 60 * 24)

  if (type === 'today') return diffDays < 1
  if (type === 'week') return diffDays <= 7
  if (type === 'month') return diffDays <= 30

  return true
}