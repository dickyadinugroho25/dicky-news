export let isDark = JSON.parse(localStorage.getItem('darkMode')) || false

export function toggleTheme() {
  isDark = !isDark
  localStorage.setItem('darkMode', JSON.stringify(isDark))
}

export function applyTheme(page, header, darkModeBtn) {
  const cards = document.querySelectorAll('.news-card')
  const mutedTexts = document.querySelectorAll('.muted-text')
  const forms = document.querySelectorAll('.form-control')

  if (isDark) {
    page.classList.remove('bg-white', 'text-slate-900')
    page.classList.add('bg-slate-950', 'text-slate-100')

    header.classList.remove('bg-white', 'border-slate-200')
    header.classList.add('bg-slate-900', 'border-slate-800')

    darkModeBtn.textContent = 'Mode Terang'
    darkModeBtn.className =
      'border border-slate-700 bg-slate-800 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-700 transition'

    cards.forEach(card => {
      card.classList.remove('bg-white', 'border-slate-200')
      card.classList.add('bg-slate-900', 'border-slate-800')
    })

    mutedTexts.forEach(text => {
      text.classList.remove('text-slate-600', 'text-slate-500')
      text.classList.add('text-slate-300')
    })

    forms.forEach(form => {
      form.classList.remove('bg-white', 'border-slate-300', 'text-slate-900')
      form.classList.add('bg-slate-900', 'border-slate-700', 'text-white')
    })
  } else {
    page.classList.remove('bg-slate-950', 'text-slate-100')
    page.classList.add('bg-white', 'text-slate-900')

    header.classList.remove('bg-slate-900', 'border-slate-800')
    header.classList.add('bg-white', 'border-slate-200')

    darkModeBtn.textContent = 'Mode Gelap'
    darkModeBtn.className =
      'border border-slate-300 px-4 py-2 rounded-lg text-sm font-medium hover:bg-slate-100 transition'

    cards.forEach(card => {
      card.classList.remove('bg-slate-900', 'border-slate-800')
      card.classList.add('bg-white', 'border-slate-200')
    })

    mutedTexts.forEach(text => {
      text.classList.remove('text-slate-300')
      text.classList.add('text-slate-600')
    })

    forms.forEach(form => {
      form.classList.remove('bg-slate-900', 'border-slate-700', 'text-white')
      form.classList.add('bg-white', 'border-slate-300', 'text-slate-900')
    })
  }
}