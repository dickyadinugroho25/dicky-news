export let bookmarks = JSON.parse(localStorage.getItem('bookmarks')) || []
export let readHistory = JSON.parse(localStorage.getItem('readHistory')) || []

export function toggleBookmark(news) {
  const exists = bookmarks.some(item => item.link === news.link)

  bookmarks = exists
    ? bookmarks.filter(item => item.link !== news.link)
    : [...bookmarks, news]

  localStorage.setItem('bookmarks', JSON.stringify(bookmarks))
}

export function addToReadHistory(news) {
  readHistory = readHistory.filter(item => item.link !== news.link)

  readHistory.unshift({
    title: news.title,
    link: news.link,
    image: news.image,
    isoDate: news.isoDate,
    description: news.description,
  })

  readHistory = readHistory.slice(0, 5)

  localStorage.setItem('readHistory', JSON.stringify(readHistory))
}