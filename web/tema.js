(() => {
  const key = 'wm_web_theme'
  let dark = false
  try { dark = localStorage.getItem(key) === 'dark' } catch {}
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme')
    const video = document.querySelector('video')
    const play = document.querySelector('.play')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const en = root.lang === 'en'
    let paused = reduced.matches
    function updatePlay() {
      play.textContent = video.paused ? (en?'▶ Play demo':'▶ Ver demo') : (en?'Ⅱ Pause':'Ⅱ Pausar')
    }
    function run() {

      video.play().catch(updatePlay)
    }
    function apply() {
      root.dataset.theme = dark ? 'dark' : 'light'
      button.setAttribute('aria-pressed',String(dark))
      document.querySelectorAll('source.night').forEach(s => s.media = dark?'all':'not all')
      if (!video) return
      video.poster = video.dataset.base+'hoy-'+root.dataset.theme+'.webp'
      for (const source of video.querySelectorAll('source')) {
        source.src = video.dataset.base + root.dataset.theme + (source.type==='video/mp4'?'.mp4':'.webm')
      }
      video.load()
      if (!paused) run()
      updatePlay()
    }
    button.hidden = false
    button.onclick = () => {
      dark = !dark
      try { localStorage.setItem(key,dark?'dark':'light') } catch {}
      apply()
    }
    apply()
    document.querySelectorAll('[data-purchase]:enabled').forEach(button=>{
      button.onclick=()=>window.alert(document.querySelector('#plans [role=status]').textContent)
    })
    if (!video) return
    video.controls = false
    play.disabled = false
    video.onplay = video.onpause = updatePlay
    play.onclick = () => {
      paused = !video.paused
      if (paused) video.pause()
      else run()
    }
    reduced.onchange = () => { if (reduced.matches) { paused = true; video.pause() } }
    const burger = document.querySelector('.burger')
    const menu = document.querySelector('#menu')
    function expand(open) {
      menu.classList.toggle('open',open)
      burger.setAttribute('aria-expanded',String(open))
    }
    burger.onclick = () => {
      expand(!menu.classList.contains('open'))
      if (menu.classList.contains('open')) menu.querySelector('a').focus()
    }
    menu.onclick = () => expand(false)
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.classList.contains('open')) {expand(false);burger.focus()}
    })
    const dock = document.querySelector('.dock')
    const start = document.querySelector('.lead .cta')
    const end = document.querySelector('.closing')
    function syncDock() {
      dock.hidden = start.getBoundingClientRect().bottom > 0 || end.getBoundingClientRect().top <= innerHeight
    }
    addEventListener('scroll',syncDock,{passive:true})
    addEventListener('resize',syncDock)
    syncDock()
  })
})()
