export function getPaginatedNews(filteredNews, currentPage, itemsPerPage) {
  const start = (currentPage - 1) * itemsPerPage
  const end = start + itemsPerPage

  return filteredNews.slice(start, end)
}

export function getTotalPages(filteredNews, itemsPerPage) {
  return Math.ceil(filteredNews.length / itemsPerPage)
}