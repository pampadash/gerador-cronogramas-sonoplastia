import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import './experience-v10.css'
import './experience-v11.css'

type PageId = 'home' | 'create' | 'templates' | 'schedules' | 'trash' | 'settings'
type ThemeMode = 'system' | 'light' | 'dark'

type Props = {
  page: PageId | null
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
  onNavigate: (page: PageId) => void
}

const entries: { id: PageId; label: string; short: string }[] = [
  { id: 'home', label: 'Início', short: 'Início' },
  { id: 'create', label: 'Criar cronograma', short: 'Criar' },
  { id: 'templates', label: 'Modelos', short: 'Modelos' },
  { id: 'schedules', label: 'Meus cronogramas', short: 'Cronogramas' },
  { id: 'trash', label: 'Lixeira', short: 'Lixeira' },
  { id: 'settings', label: 'Configurações e backup', short: 'Configurações' },
]

function motionReduced() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.crMotion !== 'full'
}

/**
 * V11: seis destinos visíveis em uma única navegação global.
 * Home: expansão inicial automática; a barra persiste durante as rotas.
 * Telas pequenas: faixa horizontal rolável, sem botão Menu ou drawer.
 */
export function SiteNavigationV11({ page, mode, setMode, onNavigate }: Props) {
  const navRef = useRef<HTMLElement>(null)
  const linksRef = useRef<HTMLDivElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const [arriving, setArriving] = useState(() => !motionReduced())
  const [smooth, setSmooth] = useState(false)
  const [motionRevision, setMotionRevision] = useState(0)

  useEffect(() => {
    const onChanged = () => { setMotionRevision(x => x + 1); if (motionReduced()) setArriving(false) }
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    addEventListener('cr11:motion', onChanged)
    mq.addEventListener('change', onChanged)
    return () => { removeEventListener('cr11:motion', onChanged); mq.removeEventListener('change', onChanged) }
  }, [])

  // Coordenadas locais ao strip: o indicador acompanha o scroll horizontal,
  // sem medir a página nem recriar snapshots a cada rota.
  useLayoutEffect(() => {
    const strip = linksRef.current
    const indicator = indicatorRef.current
    const nav = navRef.current
    const shell = nav?.closest<HTMLElement>('.cr11-layout')
    if (!strip || !indicator || !nav || !shell) return
    const active = strip.querySelector<HTMLElement>('[aria-current="page"]')
    const update = () => {
      // A altura real protege o HUD e o opt-in mesmo com fontes ou telas diferentes.
      shell.style.setProperty('--cr18-nav-bottom', `${Math.ceil(nav.getBoundingClientRect().bottom)}px`)
      if (!active) { delete indicator.dataset.positioned; return }
      indicator.style.setProperty('--cr18-indicator-x', `${active.offsetLeft + 1}px`)
      indicator.style.setProperty('--cr18-indicator-width', `${Math.max(0, active.offsetWidth - 2)}px`)
      indicator.style.setProperty('--cr18-indicator-y', `${active.offsetTop + 2}px`)
      indicator.style.setProperty('--cr18-indicator-height', `${Math.max(0, active.offsetHeight - 4)}px`)
      indicator.dataset.positioned = 'true'
    }
    update()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null
    observer?.observe(nav)
    observer?.observe(strip)
    strip.querySelectorAll('button').forEach(button => observer?.observe(button))
    window.addEventListener('resize', update, { passive: true })
    return () => { observer?.disconnect(); window.removeEventListener('resize', update); shell.style.removeProperty('--cr18-nav-bottom') }
  }, [page])

  useEffect(() => {
    const strip = linksRef.current
    const active = strip?.querySelector<HTMLElement>('[aria-current="page"]')
    if (!strip || !active) return
    const left = active.offsetLeft - Math.max(0, (strip.clientWidth - active.offsetWidth) / 2)
    // Mantenha a translação do indicador na própria faixa, inclusive em destinos distantes.
    strip.scrollTo({ left: Math.max(0, left), behavior: motionReduced() || page === 'home' ? 'instant' : 'smooth' })
  }, [page])

  // O modo econômico (scroll nativo) é o padrão. Lenis fica opcional.
  useEffect(() => {
    if (!smooth || (page !== 'home' && page !== null) || motionReduced() || !matchMedia('(pointer:fine) and (min-width:960px)').matches) return
    let disposed = false
    let clean: (() => void) | undefined
    void import('lenis').then(({ default: Lenis }) => {
      if (disposed) return
      const lenis = new Lenis({ duration: .82, smoothWheel: true, wheelMultiplier: .86 })
      let raf = 0
      const loop = (t: number) => { lenis.raf(t); raf = requestAnimationFrame(loop) }
      raf = requestAnimationFrame(loop)
      clean = () => { cancelAnimationFrame(raf); lenis.destroy() }
    }).catch(() => { /* fallback: scroll nativo */ })
    return () => { disposed = true; clean?.() }
  }, [smooth, page, motionRevision])

  // DA/UI-05: revelação progressiva em seções reais, incluindo resultados carregados
  // assincronamente. Um único IntersectionObserver, sem loop de renderização.
  useEffect(() => {
    if (!('IntersectionObserver' in window) || motionReduced()) return
    const main = document.querySelector<HTMLElement>('.cr11-layout .main-content')
    if (!main) return
    const selector = ':is(.section-block,.stat-card,.editor-panel,.preview-panel,.settings-card,.template-card,.schedule-card,.empty-state,.history-header,.history-content-panel)'
    const observer = new IntersectionObserver((items) => {
      for (const item of items) {
        if (item.isIntersecting) {
          item.target.classList.add('cr11-inview')
          item.target.classList.remove('cr18-above')
        } else if (item.boundingClientRect.bottom <= (item.rootBounds?.top ?? 0)) {
          item.target.classList.remove('cr11-inview')
          item.target.classList.add('cr18-above')
        } else if (item.boundingClientRect.top >= (item.rootBounds?.bottom ?? innerHeight)) {
          item.target.classList.remove('cr11-inview', 'cr18-above')
        }
      }
    }, { threshold: .07, rootMargin: '0px 0px -22px 0px' })
    const observed = new Set<HTMLElement>()
    let frame = 0
    const scan = () => {
      frame = 0
      // Evita animar containers gigantes e limita o trabalho em listas grandes.
      for (const element of Array.from(main.querySelectorAll<HTMLElement>(selector))) {
        if (observed.has(element) || observed.size >= 96 || element.parentElement?.closest(selector)) continue
        observed.add(element)
        element.style.setProperty('--cr11-reveal-delay', `${(observed.size % 4) * 48}ms`)
        element.classList.add('cr11-observed')
        observer.observe(element)
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(scan) }
    const changes = new MutationObserver(schedule)
    changes.observe(main, { childList: true, subtree: true })
    schedule()
    return () => {
      changes.disconnect()
      if (frame) cancelAnimationFrame(frame)
      observer.disconnect()
      for (const element of observed) {
        element.classList.remove('cr11-observed', 'cr11-inview', 'cr18-above')
        element.style.removeProperty('--cr11-reveal-delay')
      }
    }
  }, [page, motionRevision])

  const navigate = (destination: PageId) => {
    setArriving(false)
    if (destination === 'home' && page === 'home') {
      window.scrollTo({ top: 0, behavior: motionReduced() ? 'instant' : 'smooth' })
    } else {
      onNavigate(destination)
    }
    if (destination === 'home' && page === 'home') {
      // Para outras rotas o App foca o título após a transição.
      requestAnimationFrame(() => document.getElementById('cr10-hero-title')?.focus({ preventScroll: true }))
    }
  }

  return (
    <header
      ref={navRef}
      className={`cr11-nav cr11-nav--visible${arriving ? ' cr18-nav-arrival' : ''}`}
      onFocus={() => setArriving(false)}
      onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'cr18-nav-arrive') setArriving(false) }}
    >
      <nav className="cr11-nav-bar" aria-label="Navegação principal CRONOSSOM">
        <button type="button" className="cr11-brand" aria-label="CRONOSSOM SONOPLASTIA — ir para o início" onClick={() => navigate('home')}>
          <img src="/cronossom-logo.svg" alt="" width="28" height="28" />
          <span className="cr11-brand-type"><strong>CRONOSSOM</strong>{' '}<small>SONOPLASTIA</small></span>
        </button>
        <div className="cr11-links" ref={linksRef} role="group" aria-label="Páginas">
          <span ref={indicatorRef} className="cr17-active-indicator" aria-hidden="true" />
          {entries.map(({ id, label, short }) => (
            <button
              key={id}
              type="button"
              className={`cr11-link${page === id ? ' cr11-link--active' : ''}`}
              aria-label={label}
              aria-current={page === id ? 'page' : undefined}
              onFocus={event => {
                const control = event.currentTarget
                if (!control.matches(':focus-visible')) return
                // Após o scroll automático do foco, revelar o botão apenas na faixa.
                requestAnimationFrame(() => {
                  const strip = linksRef.current
                  if (!strip || document.activeElement !== control || strip.scrollWidth <= strip.clientWidth) return
                  const frame = strip.getBoundingClientRect()
                  const rect = control.getBoundingClientRect()
                  const left = frame.left + strip.clientLeft
                  const right = left + strip.clientWidth
                  const delta = rect.left < left ? rect.left - left : rect.right > right ? rect.right - right : 0
                  if (delta) strip.scrollBy({ left: delta, behavior: 'instant' })
                })
              }}
              onClick={() => navigate(id)}
            >
              <span className="cr17-link-text">{short}</span>
            </button>
          ))}
        </div>
        <div className="cr11-controls">
          <button
            type="button"
            className={`cr11-smooth${smooth ? ' cr11-smooth--active' : ''}`}
            aria-pressed={smooth}
            aria-label="Rolagem suave"
            title="Rolagem suave opcional no desktop; econômico por padrão"
            onClick={() => setSmooth(v => !v)}
          ><span aria-hidden="true">≈</span></button>
          <select className="cr11-theme" aria-label="Tema da interface" value={mode} onChange={e => setMode(e.target.value as ThemeMode)}>
            <option value="system">Automático</option>
            <option value="light">Claro</option>
            <option value="dark">Escuro</option>
          </select>
        </div>
      </nav>
    </header>
  )
}
