(() => {
  const key = 'wm_web_theme'
  let dark = false
  // Sin elección guardada, sigue al móvil
  const system = matchMedia('(prefers-color-scheme: dark)').matches
  try { const saved = localStorage.getItem(key); dark = saved ? saved === 'dark' : system } catch { dark = system }
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.classList.add('js')
  document.addEventListener('DOMContentLoaded', () => {
    const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)]
    // Modo noche: cambia también las capturas y el color de la barra del navegador
    const button = $('.theme')
    function apply() {
      root.dataset.theme = dark ? 'dark' : 'light'
      button?.setAttribute('aria-pressed', String(dark))
      all('source.night').forEach(s => s.media = dark ? 'all' : 'not all')
      $('meta[name=theme-color]')?.setAttribute('content', dark ? '#081426' : '#ffffff')
    }
    if (button) {
      button.hidden = false
      button.onclick = () => {
        dark = !dark
        try { localStorage.setItem(key, dark ? 'dark' : 'light') } catch {}
        apply()
      }
    }
    apply()
    // Menú del móvil
    const burger = $('.burger'), menu = $('#nav')
    if (burger && menu) {
      const expand = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', String(open)) }
      burger.onclick = () => {
        const open = !menu.classList.contains('open')
        expand(open)
        // El menú va antes que el botón: sin esto, con teclado se saltaría
        if (open) menu.querySelector('a').focus({ preventScroll: true })
      }
      menu.onclick = e => { if (e.target.closest('a')) expand(false) }
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && menu.classList.contains('open')) { expand(false); burger.focus() }
      })
    }
    // Pantallas de la portada: pasan solas hasta que la persona elige una
    const slides = all('.slide'), dots = all('.dots button')
    if (slides.length) {
      let at = 0, timer = 0
      const show = i => {
        at = i
        slides.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', String(k !== i)) })
        dots.forEach((d, k) => d.setAttribute('aria-pressed', String(k === i)))
      }
      const stop = () => { clearInterval(timer); timer = 0 }
      dots.forEach((d, i) => d.onclick = () => { stop(); show(i) })
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      if (!reduced.matches) timer = setInterval(() => { if (!document.hidden) show((at + 1) % slides.length) }, 3500)
      reduced.onchange = () => { if (reduced.matches) stop() }
      $('.stage').addEventListener('focusin', stop)
      show(0)
    }
    // Lista de idiomas: se cierra al tocar fuera o con Escape
    const langs = $('.langs')
    if (langs) {
      document.addEventListener('click', e => { if (!langs.contains(e.target)) langs.open = false })
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && langs.open) { langs.open = false; langs.firstElementChild.focus() } })
    }
    // Botón fijo en el móvil: solo cuando el de la portada ya no se ve
    const dock = $('.dock'), start = $('.lead .cta'), end = $('.closing')
    if (dock && start && end) {
      const sync = () => { dock.hidden = start.getBoundingClientRect().bottom > 0 || end.getBoundingClientRect().top <= innerHeight }
      addEventListener('scroll', sync, { passive: true })
      addEventListener('resize', sync)
      sync()
    }
  })
})()
