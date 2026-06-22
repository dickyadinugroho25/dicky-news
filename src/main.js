import './style.css'

import { getNews } from './api.js'
import {
  readingTime,
  formatDate,
  safeNews,
  checkDate,
} from './news.js'
import {
  bookmarks,
  readHistory,
  toggleBookmark,
  addToReadHistory,
} from './bookmark.js'
import {
  toggleTheme,
  applyTheme,
} from './theme.js'
import {
  getPaginatedNews,
  getTotalPages,
} from './pagination.js'

const categories = [
  { name: 'Beranda', value: 'terkini' },
  { name: 'Nasional', value: 'politik' },
  { name: 'Internasional', value: 'dunia' },
  { name: 'Ekonomi', value: 'ekonomi' },
  { name: 'Olahraga', value: 'olahraga' },
  { name: 'Teknologi', value: 'tekno' },
  { name: 'Hiburan', value: 'hiburan' },
  { name: 'Gaya Hidup', value: 'lifestyle' },
]

let allNews = []
let filteredNews = []
let activeCategory = 'terkini'
let currentPage = 1
const itemsPerPage = 8

const avatarList = [
  'https://i.pravatar.cc/80?img=11',
  'https://i.pravatar.cc/80?img=15',
  'https://i.pravatar.cc/80?img=21',
  'https://i.pravatar.cc/80?img=33',
  'https://i.pravatar.cc/80?img=48'
]

document.querySelector('#app').innerHTML = `
<div id="page" class="min-h-screen bg-white text-slate-900 transition-colors duration-300">
  <div class="bg-slate-900 text-white py-2 text-sm overflow-hidden">
    <div class="ticker-wrapper">
      <div class="ticker-text">
        Pantau berita terbaru dari berbagai sumber informasi Indonesia.
      </div>
    </div>
  </div>

  <header id="header" class="bg-white border-b border-slate-200 sticky top-0 z-50">
    <nav class="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between gap-5">
      <div class="flex items-center gap-3">
        <div class="w-10 h-10 bg-blue-600 rounded-lg"></div>
        <div>
          <h1 class="font-bold text-lg">Kabar Indonesia</h1>
          <p class="text-xs text-slate-500">Portal Informasi Indonesia</p>
        </div>
      </div>

      <div class="hidden lg:flex gap-6 text-sm font-medium">
        ${categories.map(item => `
          <button class="category-btn hover:text-blue-600 transition" data-category="${item.value}">
            ${item.name}
          </button>
        `).join('')}
      </div>

      <div class="flex items-center gap-3">
        <select id="mobileCategory" class="form-control lg:hidden px-3 py-2 rounded-lg border bg-white text-sm">
          ${categories.map(item => `<option value="${item.value}">${item.name}</option>`).join('')}
        </select>

        <button id="darkModeBtn" class="border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition">
          Mode Gelap
        </button>
      </div>
    </nav>
  </header>

  <main id="mainContent" class="max-w-6xl mx-auto px-5 py-10"></main>

  <button id="scrollTopBtn"
    class="hidden fixed bottom-6 right-6 bg-slate-900 text-white px-4 py-3 rounded-full shadow-lg">
    Ke Atas
  </button>

  <footer class="bg-slate-900 text-white py-14">
    <div class="max-w-5xl mx-auto px-5 grid md:grid-cols-5 gap-10">
      <div>
        <h2 class="text-2xl font-bold mb-3">Kabar Indonesia</h2>
        <p class="text-slate-400 text-sm">
          Menampilkan berita terbaru dari beberapa kategori secara sederhana dan mudah dibaca.
        </p>
      </div>


      <div>
  <h3 class="font-semibold mb-4">Ikuti Kami</h3>

  <div class="space-y-3 text-sm">
    <a href="#" class="block text-slate-400 hover:text-white transition">
      Facebook
    </a>

    <a href="#" class="block text-slate-400 hover:text-white transition">
      Instagram
    </a>

    <a href="#" class="block text-slate-400 hover:text-white transition">
      X (Twitter)
    </a>

    <a href="#" class="block text-slate-400 hover:text-white transition">
      YouTube
    </a>

    <a href="#" class="block text-slate-400 hover:text-white transition">
      TikTok
    </a>
  </div>
</div>

      <div>
        <h3 class="font-semibold mb-4">Navigasi</h3>
        <div class="space-y-2 text-sm">
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="terkini">Beranda</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="politik">Nasional</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="dunia">Internasional</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="tekno">Teknologi</button>
        </div>
      </div>

      <div>
        <h3 class="font-semibold mb-4">Kategori</h3>
        <div class="space-y-2 text-sm">
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="ekonomi">Ekonomi</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="olahraga">Olahraga</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="lifestyle">Gaya Hidup</button>
          <button class="footer-category block text-slate-400 hover:text-white transition" data-category="hiburan">Hiburan</button>
        </div>
      </div>

      <div>
        <h3 class="font-semibold mb-4">Berlangganan</h3>
        <div class="flex">
          <input
            id="subscribeEmail"
            type="email"
            placeholder="Masukkan email"
            class="w-full px-4 py-3 rounded-l-lg text-slate-900 outline-none"
          >

          <button
            id="subscribeBtn"
            class="bg-blue-600 px-5 rounded-r-lg hover:bg-blue-700 transition">
            Kirim
          </button>
        </div>

        <p id="subscribeMessage" class="text-slate-400 text-sm mt-3"></p>
      </div>
    </div>
  </footer>
</div>
`

const page = document.querySelector('#page')
const header = document.querySelector('#header')
const mainContent = document.querySelector('#mainContent')
const mobileCategory = document.querySelector('#mobileCategory')
const categoryButtons = document.querySelectorAll('.category-btn')
const darkModeBtn = document.querySelector('#darkModeBtn')
const scrollTopBtn = document.querySelector('#scrollTopBtn')

function runTheme() {
  applyTheme(page, header, darkModeBtn)
}

async function fetchNews(category = 'terkini') {
  mainContent.innerHTML = `
    <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
      ${Array.from({ length: 8 }, () => `
        <div class="animate-pulse">
          <div class="h-40 bg-slate-200 rounded-xl mb-4"></div>
          <div class="h-4 bg-slate-200 rounded mb-2"></div>
          <div class="h-4 bg-slate-200 rounded w-2/3"></div>
        </div>
      `).join('')}
    </div>
  `

  try {
    allNews = await getNews(category)
    filteredNews = allNews
    currentPage = 1
    renderHome()
  } catch (error) {
    mainContent.innerHTML = `
      <div class="bg-red-100 text-red-700 p-5 rounded-xl">
        Data berita gagal dimuat. Periksa koneksi internet atau alamat API.
      </div>
    `
  }

  runTheme()
}

function renderHome() {
  mainContent.innerHTML = `
    <section id="headline" class="grid lg:grid-cols-2 gap-12 items-center mb-16"></section>

    <section class="grid md:grid-cols-3 gap-5 mb-16">
      <div class="stat-card bg-blue-600 text-white p-6 rounded-2xl">
        <p class="text-sm opacity-80">Jumlah Artikel</p>
        <h3 class="text-3xl font-bold">${filteredNews.length}</h3>
      </div>

      <div class="stat-card bg-slate-900 text-white p-6 rounded-2xl">
        <p class="text-sm opacity-80">Kategori Aktif</p>
        <h3 class="text-3xl font-bold">
          ${categories.find(item => item.value === activeCategory)?.name || 'Beranda'}
        </h3>
      </div>

      <div class="stat-card bg-slate-100 text-slate-900 p-6 rounded-2xl border border-slate-200">
        <p class="text-sm text-slate-500">Artikel Tersimpan</p>
        <h3 class="text-3xl font-bold">${bookmarks.length}</h3>
      </div>
    </section>

    <section class="mb-16">
      <div class="mb-8">
        <h2 class="text-xl font-bold">Berita Terbaru</h2>
        <p class="muted-text text-sm mt-1">Daftar berita terbaru berdasarkan kategori yang dipilih.</p>
      </div>
      <div id="todayTrending" class="grid md:grid-cols-5 gap-4"></div>
    </section>

    <section class="mb-16">
      <div class="mb-8">
        <h2 class="text-xl font-bold">Berita Pilihan</h2>
      </div>
      <div id="trendingNews" class="grid md:grid-cols-3 gap-6"></div>
    </section>

    <section class="mb-16">
      <div class="flex flex-col md:flex-row justify-between gap-4 mb-8">
        <h2 class="text-xl font-bold">Artikel Terbaru</h2>

        <div class="flex flex-col md:flex-row gap-3">
          <input id="searchInput" type="text" placeholder="Cari berita..."
            class="form-control px-4 py-3 rounded-xl border border-slate-300 bg-white outline-none focus:ring-2 focus:ring-blue-500">

          <select id="dateFilter" class="form-control px-4 py-3 rounded-xl border border-slate-300 bg-white">
            <option value="all">Semua Tanggal</option>
            <option value="today">Hari Ini</option>
            <option value="week">Minggu Ini</option>
            <option value="month">Bulan Ini</option>
          </select>

          <button id="showBookmarkBtn" class="bg-blue-600 text-white px-4 py-3 rounded-xl hover:bg-blue-700 transition">
            Artikel Tersimpan
          </button>
        </div>
      </div>

      <div id="newsContainer" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-8"></div>
      <div id="pagination" class="flex justify-center gap-2 mt-10 flex-wrap"></div>
    </section>

    <section class="info-box mb-16 bg-slate-900 rounded-2xl p-10 text-white">
      <h2 class="text-4xl font-bold mb-3">Informasi dalam Satu Tempat</h2>
      <p class="text-slate-300">Pengguna dapat membaca, mencari, menyimpan, dan membagikan berita sesuai kebutuhan.</p>
    </section>
  `

  renderHeadline(filteredNews[0])
  renderTodayTrending(filteredNews.slice(0, 5))
  renderTrending(filteredNews.slice(1, 4))
  renderNews()
  renderPagination()
  setupHomeEvents()
  runTheme()
}

function renderHeadline(news) {
  const headline = document.querySelector('#headline')
  if (!headline || !news) return

  headline.innerHTML = `
    <div>
      <p class="text-sm text-blue-600 font-semibold mb-5">Sorotan Utama</p>

      <button class="detail-btn text-left group" data-news='${safeNews(news)}'>
        <h2 class="text-4xl md:text-5xl font-bold leading-tight mb-5 group-hover:text-blue-600 transition">
          ${news.title}
        </h2>
      </button>

      <p class="muted-text mb-5">${news.description || 'Deskripsi tidak tersedia.'}</p>
      <p class="muted-text text-sm mb-5">${formatDate(news.isoDate)} · ${readingTime(news.description)} menit baca</p>

      <button class="detail-btn text-blue-600 font-semibold" data-news='${safeNews(news)}'>
        Baca Selengkapnya
      </button>
    </div>

    <button class="detail-btn block overflow-hidden rounded-2xl shadow" data-news='${safeNews(news)}'>
      <img src="${news.image}" alt="${news.title}"
        class="w-full h-80 object-cover hover:scale-105 transition duration-500">
    </button>
  `
}

function renderTodayTrending(list) {
  const todayTrending = document.querySelector('#todayTrending')
  if (!todayTrending) return

  todayTrending.innerHTML = list.map((news, index) => `
    <button class="detail-btn news-card text-left rounded-xl border p-4 hover:shadow-md transition"
      data-news='${safeNews(news)}'>
      <p class="text-sm font-bold text-blue-600 mb-3">0${index + 1}</p>
      <h3 class="font-bold text-sm line-clamp-2 mb-3 hover:text-blue-600 transition">${news.title}</h3>
      <p class="muted-text text-xs">${formatDate(news.isoDate)}</p>
    </button>
  `).join('')
}

function renderTrending(list) {
  const trendingNews = document.querySelector('#trendingNews')
  if (!trendingNews) return

  trendingNews.innerHTML = list.map((news, index) => `
    <button class="detail-btn news-card text-left rounded-xl p-4 shadow-sm flex gap-4 border hover:shadow-md transition"
      data-news='${safeNews(news)}'>
      <div class="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm shrink-0">
        ${index + 1}
      </div>

      <img src="${news.image}" class="w-28 h-20 object-cover rounded-lg" alt="${news.title}">

      <div>
        <h3 class="font-bold text-sm line-clamp-2 hover:text-blue-600 transition">${news.title}</h3>
        <p class="text-xs text-blue-600 mt-2">${formatDate(news.isoDate)}</p>
      </div>
    </button>
  `).join('')
}

function renderNews() {
  const newsContainer = document.querySelector('#newsContainer')
  if (!newsContainer) return

  const currentNews = getPaginatedNews(filteredNews, currentPage, itemsPerPage)

  if (!currentNews.length) {
    newsContainer.innerHTML = `<p class="col-span-full text-center muted-text">Artikel tidak ditemukan.</p>`
    return
  }

  newsContainer.innerHTML = currentNews.map(news => {
    const isSaved = bookmarks.some(item => item.link === news.link)

    return `
      <article class="news-card rounded-xl overflow-hidden hover:shadow-xl transition border">
        <button class="detail-btn block w-full text-left" data-news='${safeNews(news)}'>
          <img src="${news.image}" class="w-full h-40 object-cover" alt="${news.title}">
        </button>

        <div class="p-4">
          <button class="detail-btn text-left" data-news='${safeNews(news)}'>
            <h3 class="font-bold text-base line-clamp-2 mb-3 hover:text-blue-600 transition">${news.title}</h3>
          </button>

          <p class="muted-text text-sm line-clamp-2 mb-3">${news.description || 'Deskripsi tidak tersedia.'}</p>
          <p class="text-xs text-blue-600 mb-4">
            ${formatDate(news.isoDate)} · ${readingTime(news.description)} menit baca
          </p>

          <div class="grid grid-cols-3 gap-2">
            <button class="detail-btn h-10 bg-blue-600 text-white px-2 rounded-lg text-xs font-medium"
              data-news='${safeNews(news)}'>
              Baca
            </button>

            <button class="bookmark-btn h-10 px-2 rounded-lg text-xs font-medium ${isSaved ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-900'}"
              data-news='${safeNews(news)}'>
              ${isSaved ? 'Tersimpan' : 'Simpan'}
            </button>

            <button class="share-btn h-10 bg-slate-100 px-2 rounded-lg text-xs font-medium text-slate-900"
              data-title="${news.title}"
              data-link="${news.link}">
              Bagikan
            </button>
          </div>
        </div>
      </article>
    `
  }).join('')

  setupCardEvents()
  runTheme()
}

function renderDetailPage(news) {
  addToReadHistory(news)

  const relatedNews = allNews.filter(item => item.link !== news.link).slice(0, 3)
  const popularNews = allNews.filter(item => item.link !== news.link).slice(1, 4)
  const commentKey = `comments-${news.link}`

  mainContent.innerHTML = `
    <section class="max-w-6xl mx-auto">
      <div class="text-sm muted-text mb-8">
        <button id="backHomeText" class="hover:text-blue-600">Beranda</button>
        <span class="mx-2">/</span>
        <span>${categories.find(item => item.value === activeCategory)?.name || 'Berita'}</span>
        <span class="mx-2">/</span>
        <span>Detail Berita</span>
      </div>

      <div class="grid lg:grid-cols-3 gap-10">
        <article id="detailArticle" class="lg:col-span-2">
          <p class="text-sm text-blue-600 font-semibold mb-3">
            ${categories.find(item => item.value === activeCategory)?.name || 'Berita'}
          </p>

          <h1 class="text-3xl md:text-4xl font-bold leading-tight mb-4">
            ${news.title}
          </h1>

          <p class="muted-text text-sm mb-6">
            ${formatDate(news.isoDate)} · ${readingTime(news.description)} menit baca
          </p>

          <img
            src="${news.image}"
            alt="${news.title}"
            class="w-full h-[360px] object-cover rounded-2xl shadow mb-5"
          >

          <p class="muted-text text-sm mb-8">
            Gambar berita bersumber dari portal berita terkait.
          </p>

          <div class="space-y-5 muted-text text-base leading-8 mb-10">
            <p>${news.description || 'Deskripsi berita tidak tersedia.'}</p>
            <p>
              Ringkasan berita ditampilkan agar pembaca dapat melihat gambaran isi artikel.
            </p>
            <p>
              Untuk membaca artikel lengkap, pengguna dapat membuka sumber asli melalui tombol yang tersedia.
            </p>
          </div>

          <div class="flex flex-wrap gap-3 mb-14">
            <a href="${news.link}" target="_blank"
              class="bg-blue-600 text-white px-5 py-3 rounded-lg text-sm">
              Baca Sumber Asli
            </a>

            <button class="bookmark-detail-btn bg-slate-200 text-slate-900 px-5 py-3 rounded-lg text-sm"
              data-news='${safeNews(news)}'>
              Simpan Artikel
            </button>

            <button class="share-detail-btn bg-slate-900 text-white px-5 py-3 rounded-lg text-sm"
              data-title="${news.title}"
              data-link="${news.link}">
              Bagikan
            </button>

            <button id="focusModeBtn"
              class="border border-slate-300 text-slate-900 px-5 py-3 rounded-lg text-sm">
              Mode Baca Fokus
            </button>
          </div>

          <section class="mb-14">
            <h2 class="text-xl font-bold mb-5">Komentar</h2>

            <textarea
              id="commentInput"
              class="form-control w-full h-28 border border-slate-300 rounded-xl p-4 outline-none focus:ring-2 focus:ring-blue-500 mb-3"
              placeholder="Tulis komentar..."
            ></textarea>

            <button id="sendCommentBtn" class="bg-blue-600 text-white px-5 py-2 rounded-lg text-sm mb-8">
              Kirim
            </button>

            <div id="commentList" class="space-y-6"></div>
          </section>
        </article>

        <aside id="detailSidebar">
          <h2 class="text-xl font-bold mb-5">Berita Terpopuler</h2>

          <div class="space-y-5">
            ${popularNews.map((item, index) => `
              <button
                class="detail-btn news-card w-full text-left flex gap-4 border rounded-xl p-3 hover:shadow-md transition"
                data-news='${safeNews(item)}'
              >
                <div class="w-7 h-7 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs shrink-0">
                  ${index + 1}
                </div>

                <img
                  src="${item.image}"
                  class="w-24 h-16 object-cover rounded-lg"
                  alt="${item.title}"
                >

                <div>
                  <h3 class="font-bold text-sm line-clamp-2">${item.title}</h3>
                  <p class="text-xs text-blue-600 mt-2">${formatDate(item.isoDate)}</p>
                </div>
              </button>
            `).join('')}
          </div>

          <div class="mt-10">
            <h2 class="text-xl font-bold mb-5">Terakhir Dibaca</h2>
            <div class="space-y-5">
              ${renderReadHistory()}
            </div>
          </div>
        </aside>
      </div>

      <section class="mt-16">
        <div class="flex justify-between items-center mb-6">
          <h2 class="text-xl font-bold">Berita Terkait</h2>

          <button id="backHomeBtn" class="border border-slate-300 px-4 py-2 rounded-lg text-sm hover:bg-slate-100">
            Lihat Semua
          </button>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
          ${relatedNews.map(item => `
            <button
              class="detail-btn news-card text-left rounded-xl border overflow-hidden hover:shadow-md transition"
              data-news='${safeNews(item)}'
            >
              <img src="${item.image}" class="w-full h-40 object-cover" alt="${item.title}">

              <div class="p-4">
                <h3 class="font-bold text-base line-clamp-2 mb-3">${item.title}</h3>
                <p class="text-xs text-blue-600">${formatDate(item.isoDate)}</p>
              </div>
            </button>
          `).join('')}
        </div>
      </section>
    </section>
  `

  setupDetailEvents(news, commentKey)
  setupCardEvents()
  runTheme()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function setupDetailEvents(news, commentKey) {
  function getComments() {
    return JSON.parse(localStorage.getItem(commentKey)) || []
  }

  function saveComments(comments) {
    localStorage.setItem(commentKey, JSON.stringify(comments))
  }

  function renderComments() {
    const commentList = document.querySelector('#commentList')
    const comments = getComments()

    if (!comments.length) {
      commentList.innerHTML = `
        <p class="muted-text text-sm">
          Belum ada komentar.
        </p>
      `
      return
    }

    commentList.innerHTML = comments.map((comment, index) => `
      <div class="border-t pt-6">
        <div class="flex gap-4">
          <img src="${comment.avatar}" class="w-14 h-14 rounded-xl object-cover" alt="${comment.name}">

          <div class="flex-1">
            <div class="flex flex-wrap items-center gap-2 mb-2">
              <p class="font-semibold text-sm">${comment.name}</p>
              <span class="muted-text text-sm">•</span>
              <p class="muted-text text-sm">${comment.date}</p>
            </div>

            <p class="muted-text text-base leading-7">${comment.text}</p>

            <button class="reply-toggle text-blue-600 text-sm font-semibold mt-3" data-index="${index}">
              Balas
            </button>

            <div class="reply-form hidden mt-4" id="replyForm-${index}">
              <textarea
                class="reply-input form-control w-full h-20 border border-slate-300 rounded-xl p-3 outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                placeholder="Tulis balasan..."
              ></textarea>

              <button class="send-reply bg-slate-900 text-white px-4 py-2 rounded-lg text-sm" data-index="${index}">
                Kirim Balasan
              </button>
            </div>

            <div class="mt-5 space-y-5">
              ${(comment.replies || []).map(reply => `
                <div class="flex gap-4">
                  <img src="${reply.avatar}" class="w-12 h-12 rounded-xl object-cover" alt="${reply.name}">

                  <div>
                    <div class="flex flex-wrap items-center gap-2 mb-2">
                      <p class="font-semibold text-sm">${reply.name}</p>
                      <span class="muted-text text-sm">•</span>
                      <p class="muted-text text-sm">${reply.date}</p>
                    </div>

                    <p class="muted-text text-base leading-7">${reply.text}</p>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    `).join('')

    setupReplyEvents()
  }

  function setupReplyEvents() {
    document.querySelectorAll('.reply-toggle').forEach(button => {
      button.addEventListener('click', () => {
        document.querySelector(`#replyForm-${button.dataset.index}`).classList.toggle('hidden')
      })
    })

    document.querySelectorAll('.send-reply').forEach(button => {
      button.addEventListener('click', () => {
        const index = Number(button.dataset.index)
        const form = document.querySelector(`#replyForm-${index}`)
        const input = form.querySelector('.reply-input')
        const text = input.value.trim()

        if (!text) {
          alert('Balasan tidak boleh kosong.')
          return
        }

        const comments = getComments()

        comments[index].replies = comments[index].replies || []
        comments[index].replies.push({
          name: 'Pembaca',
          text,
          date: new Date().toLocaleString('id-ID'),
          avatar: avatarList[Math.floor(Math.random() * avatarList.length)]
        })

        saveComments(comments)
        renderComments()
      })
    })
  }

  document.querySelector('#sendCommentBtn').addEventListener('click', () => {
    const input = document.querySelector('#commentInput')
    const text = input.value.trim()

    if (!text) {
      alert('Komentar tidak boleh kosong.')
      return
    }

    const comments = getComments()

    comments.unshift({
      name: 'Pembaca',
      text,
      date: new Date().toLocaleString('id-ID'),
      avatar: avatarList[Math.floor(Math.random() * avatarList.length)],
      replies: []
    })

    saveComments(comments)
    input.value = ''
    renderComments()
  })

  document.querySelector('#focusModeBtn').addEventListener('click', event => {
    const sidebar = document.querySelector('#detailSidebar')
    const article = document.querySelector('#detailArticle')

    sidebar.classList.toggle('hidden')
    article.classList.toggle('lg:col-span-2')
    article.classList.toggle('lg:col-span-3')

    event.target.textContent = sidebar.classList.contains('hidden')
      ? 'Tampilkan Sidebar'
      : 'Mode Baca Fokus'
  })

  document.querySelector('#backHomeText').addEventListener('click', () => {
    renderHome()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })

  document.querySelector('#backHomeBtn').addEventListener('click', () => {
    renderHome()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })

  document.querySelector('.bookmark-detail-btn').addEventListener('click', event => {
    toggleBookmark(news)
    event.target.textContent = 'Tersimpan'
  })

  document.querySelector('.share-detail-btn').addEventListener('click', async event => {
    const link = event.target.dataset.link
    const title = event.target.dataset.title

    if (navigator.share) {
      await navigator.share({ title, url: link })
    } else {
      await navigator.clipboard.writeText(link)
      alert('Tautan artikel berhasil disalin.')
    }
  })

  renderComments()
}

function renderReadHistory() {
  if (!readHistory.length) {
    return `<p class="muted-text text-sm">Belum ada artikel yang dibaca.</p>`
  }

  return readHistory.map(item => `
    <button
      class="detail-btn news-card w-full text-left flex gap-4 border rounded-xl p-3 hover:shadow-md transition"
      data-news='${safeNews(item)}'
    >
      <img src="${item.image}" class="w-24 h-16 object-cover rounded-lg" alt="${item.title}">

      <div>
        <h3 class="font-bold text-sm line-clamp-2">${item.title}</h3>
        <p class="text-xs text-blue-600 mt-2">${formatDate(item.isoDate)}</p>
      </div>
    </button>
  `).join('')
}

function setupHomeEvents() {
  document.querySelector('#searchInput').addEventListener('input', filterNews)
  document.querySelector('#dateFilter').addEventListener('change', filterNews)

  document.querySelector('#showBookmarkBtn').addEventListener('click', () => {
    filteredNews = bookmarks
    currentPage = 1
    renderHome()
  })

  setupCardEvents()
}

function setupCardEvents() {
  document.querySelectorAll('.detail-btn').forEach(button => {
    button.addEventListener('click', () => {
      const news = JSON.parse(button.dataset.news)
      renderDetailPage(news)
    })
  })

  document.querySelectorAll('.bookmark-btn').forEach(button => {
    button.addEventListener('click', event => {
      event.stopPropagation()
      const news = JSON.parse(button.dataset.news)
      toggleBookmark(news)
      renderHome()
    })
  })

  document.querySelectorAll('.share-btn').forEach(button => {
    button.addEventListener('click', async event => {
      event.stopPropagation()

      const link = button.dataset.link
      const title = button.dataset.title

      if (navigator.share) {
        await navigator.share({ title, url: link })
      } else {
        await navigator.clipboard.writeText(link)
        alert('Tautan artikel berhasil disalin.')
      }
    })
  })
}

function renderPagination() {
  const pagination = document.querySelector('#pagination')
  if (!pagination) return

  const totalPages = getTotalPages(filteredNews, itemsPerPage)

  if (totalPages <= 1) {
    pagination.innerHTML = ''
    return
  }

  let paginationHTML = `
    <button class="page-btn px-4 py-2 rounded-lg border ${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : ''}"
      data-page="${currentPage - 1}"
      ${currentPage === 1 ? 'disabled' : ''}>
      Sebelumnya
    </button>
  `

  for (let i = 1; i <= totalPages; i++) {
    paginationHTML += `
      <button class="page-btn px-4 py-2 rounded-lg border ${currentPage === i ? 'bg-blue-600 text-white' : ''}"
        data-page="${i}">
        ${i}
      </button>
    `
  }

  paginationHTML += `
    <button class="page-btn px-4 py-2 rounded-lg border ${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : ''}"
      data-page="${currentPage + 1}"
      ${currentPage === totalPages ? 'disabled' : ''}>
      Berikutnya
    </button>
  `

  pagination.innerHTML = paginationHTML

  document.querySelectorAll('.page-btn').forEach(button => {
    button.addEventListener('click', () => {
      const pageNumber = Number(button.dataset.page)

      if (pageNumber < 1 || pageNumber > totalPages) return

      currentPage = pageNumber
      renderNews()
      renderPagination()
      runTheme()

      const newsSection = document.querySelector('#newsContainer')
      if (newsSection) {
        window.scrollTo({
          top: newsSection.offsetTop - 120,
          behavior: 'smooth',
        })
      }
    })
  })
}

function filterNews() {
  const keyword = document.querySelector('#searchInput').value.toLowerCase()
  const dateValue = document.querySelector('#dateFilter').value

  filteredNews = allNews.filter(news => {
    const titleMatch = news.title.toLowerCase().includes(keyword)
    const dateMatch = checkDate(news.isoDate, dateValue)
    return titleMatch && dateMatch
  })

  currentPage = 1

  renderHeadline(filteredNews[0])
  renderTodayTrending(filteredNews.slice(0, 5))
  renderTrending(filteredNews.slice(1, 4))
  renderNews()
  renderPagination()
  runTheme()
}

function setupFooterEvents() {
  document.querySelectorAll('.footer-category').forEach(button => {
    button.addEventListener('click', () => {
      activeCategory = button.dataset.category
      mobileCategory.value = activeCategory
      fetchNews(activeCategory)

      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      })
    })
  })

  const subscribeBtn = document.querySelector('#subscribeBtn')

  if (subscribeBtn) {
    subscribeBtn.addEventListener('click', () => {
      const email = document.querySelector('#subscribeEmail').value
      const message = document.querySelector('#subscribeMessage')

      if (!email) {
        message.textContent = 'Masukkan email terlebih dahulu'
        return
      }

      if (!email.includes('@')) {
        message.textContent = 'Format email tidak valid'
        return
      }

      message.textContent = 'Berlangganan berhasil'
      document.querySelector('#subscribeEmail').value = ''
    })
  }
}

categoryButtons.forEach(button => {
  button.addEventListener('click', () => {
    activeCategory = button.dataset.category
    mobileCategory.value = activeCategory
    fetchNews(activeCategory)
  })
})

mobileCategory.addEventListener('change', () => {
  activeCategory = mobileCategory.value
  fetchNews(activeCategory)
})

darkModeBtn.addEventListener('click', () => {
  toggleTheme()
  runTheme()
})

window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('hidden', window.scrollY <= 400)
})

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' })
})

setupFooterEvents()
fetchNews(activeCategory)
runTheme()