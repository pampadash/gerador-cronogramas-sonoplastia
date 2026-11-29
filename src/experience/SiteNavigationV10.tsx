import { useEffect, useRef, useState } from 'react'
import './experience-v10.css'

type ThemeMode = 'system' | 'light' | 'dark'
type PageId = 'home' | 'create' | 'templates' | 'schedules' | 'trash' | 'settings'

type SiteNavigationV10Props = {
  page: PageId
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
  onNavigate: (page: PageId) => void
}

const entries: Array<{ id: PageId; name: string }> = [
  { id: 'home', name: 'Início' },
  { id: 'create', name: 'Criar cronograma' },
  { id: 'templates', name: 'Modelos' },
  { id: 'schedules', name: 'Meus cronogramas' },
  { id: 'trash', name: 'Lixeira' },
  { id: 'settings', name: 'Configurações e backup' },
]

const hasReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** V10 — barra contextual global; modo econômico padrão; menu acessível. */
export function SiteNavigationV10({ page, mode, setMode, onNavigate }: SiteNavigationV10Props) {
  const [revealed, setRevealed] = useState(page !== 'home')
  const [open, setOpen] = useState(false)
  const [smooth, setSmooth] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let pending = 0
    const update = () => {
      pending = 0
      setRevealed(open || page !== 'home' || window.scrollY > window.innerHeight * 0.57)
    }
    const schedule = () => { if (!pending) pending = window.requestAnimationFrame(update) }
    schedule()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      if (pending) window.cancelAnimationFrame(pending)
    }
  }, [page, open])

  // Lenis somente após escolha explícita, em desktop e com movimento permitido.
  useEffect(() => {
    if (!smooth || open || page !== 'home' || hasReducedMotion() || !window.matchMedia('(pointer: fine) and (min-width: 960px)').matches) return
    let disposed = false
    let disposeInstance: (() => void) | undefined
    void import('lenis').then(({ default: Lenis }) => {
      if (disposed) return
      const instance = new Lenis({ duration: 0.87, smoothWheel: true, wheelMultiplier: 0.78 })
      let frameId = 0
      const frame = (time: number) => {
        instance.raf(time)
        frameId = window.requestAnimationFrame(frame)
      }
      frameId = window.requestAnimationFrame(frame)
      disposeInstance = () => { window.cancelAnimationFrame(frameId); instance.destroy() }
    }).catch(() => { /* scroll nativo preservado */ })
    return () => { disposed = true; disposeInstance?.() }
  }, [smooth, page, open])

  useEffect(() => {
    if (!open) return
    const panel = dialogRef.current
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const originalOverflow = document.body.style.overflow
    const menuButton = triggerRef.current
    document.body.style.overflow = 'hidden'
    panel?.querySelector<HTMLElement>('button:not([disabled])')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); setOpen(false); return }
      if (event.key !== 'Tab' || !panel) return
      const targets = Array.from(panel.querySelectorAll<HTMLElement>('button:not([disabled]), select:not([disabled])'))
        .filter((node) => node.getClientRects().length > 0)
      if (!targets.length) return
      const first = targets[0], last = targets[targets.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = originalOverflow
      document.removeEventListener('keydown', onKey)
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
      else if (menuButton?.isConnected) menuButton.focus({ preventScroll: true })
    }
  }, [open])


  const navigate = (destination: PageId) => {
    setOpen(false)
    if (destination === page && destination === 'home') {
      window.scrollTo({ top: 0, behavior: hasReducedMotion() ? 'instant' : 'smooth' })
    } else {
      onNavigate(destination)
    }
  }

  return (
    <>
      <header className={`cr9-nav cr10-nav${revealed ? ' cr9-nav--visible' : ''}`} aria-hidden={!revealed}>
        {revealed && (
          <nav className="cr9-nav-bar" aria-label="Navegação principal CRONOSSOM">
            <button className="cr9-nav-brand" type="button" onClick={() => navigate('home')} aria-label="CRONOSSOM — ir para o início">
              <img src="/cronossom-logo.svg" width="28" height="28" alt="" />
              <span>CRONOSSOM</span>
            </button>
            <div className="cr9-nav-links" aria-label="Atalhos">
              {entries.slice(0, 4).map((entry) => (
                <button type="button" key={entry.id} className={page === entry.id ? 'cr9-nav-link cr9-nav-link--active' : 'cr9-nav-link'} aria-current={page === entry.id ? 'page' : undefined} onClick={() => navigate(entry.id)}>
                  {entry.name === 'Criar cronograma' ? 'Criar' : entry.name === 'Meus cronogramas' ? 'Histórico' : entry.name}
                </button>
              ))}
            </div>
            <div className="cr9-nav-controls">
              <label className="cr9-theme-control">
                <span className="cr9-sr-only">Tema da interface</span>
                <select value={mode} aria-label="Tema da interface" onChange={(event) => setMode(event.target.value as ThemeMode)}>
                  <option value="system">Automático</option>
                  <option value="light">Claro</option>
                  <option value="dark">Escuro</option>
                </select>
              </label>
              <button ref={triggerRef} type="button" className="cr9-menu-open" aria-label="Abrir menu" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(true)}>
                <span>Menu</span><span aria-hidden="true" className="cr9-menu-glyph"><i/><i/></span>
              </button>
            </div>
          </nav>
        )}
      </header>
      {open && revealed && (
        <div className="cr9-drawer-layer">
          <button className="cr9-drawer-backdrop" type="button" aria-label="Fechar navegação" onClick={() => setOpen(false)} />
          <div className="cr9-drawer" ref={dialogRef} role="dialog" aria-modal="true" aria-label="Menu de navegação do CRONOSSOM">
            <div className="cr9-drawer-header">
              <div className="cr9-drawer-brand"><img src="/cronossom-logo.svg" width="30" height="30" alt="" /><strong>CRONOSSOM</strong></div>
              <button type="button" className="cr9-drawer-close" onClick={() => setOpen(false)} aria-label="Fechar menu">×</button>
            </div>
            <p className="cr9-drawer-overline">NAVEGAÇÃO</p>
            <div className="cr9-drawer-links">
              {entries.map((entry, index) => (
                <button key={entry.id} type="button" aria-current={page === entry.id ? 'page' : undefined} onClick={() => navigate(entry.id)} className={page === entry.id ? 'cr9-drawer-link cr9-drawer-link--active' : 'cr9-drawer-link'}>
                  <span className="cr9-drawer-index">{String(index + 1).padStart(2, '0')}</span>
                  <span>{entry.name}</span>
                  <span aria-hidden="true">↗</span>
                </button>
              ))}
            </div>
            <div className="cr9-drawer-preferences">
              <label>Rolagem
                <select aria-label="Modo de rolagem" value={smooth ? 'smooth' : 'native'} onChange={(event) => setSmooth(event.target.value === 'smooth')}>
                  <option value="native">Econômica (nativa)</option><option value="smooth">Suave (desktop)</option>
                </select>
              </label>
              <label>Tema
                <select aria-label="Tema no menu" value={mode} onChange={(event) => setMode(event.target.value as ThemeMode)}>
                  <option value="system">Automático</option><option value="light">Claro</option><option value="dark">Escuro</option>
                </select>
              </label>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
