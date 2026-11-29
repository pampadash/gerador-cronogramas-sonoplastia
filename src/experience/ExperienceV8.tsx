import { useCallback, useEffect, useRef, useState } from 'react'
import './experience-v8.css'

type ThemeMode = 'system' | 'light' | 'dark'

interface ExperienceV8Props {
  onCreate: () => void
  onTemplates: () => void
  onSchedules: () => void
  onTrash: () => void
  onSettings: () => void
  mode: ThemeMode
  setMode: (mode: ThemeMode) => void
}

const menuItems = [
  { label: 'Criar cronograma', key: 'create' },
  { label: 'Meus modelos', key: 'templates' },
  { label: 'Meus cronogramas', key: 'schedules' },
  { label: 'Lixeira', key: 'trash' },
  { label: 'Configurações e backup', key: 'settings' },
] as const

// Lê o estado inicial antes do primeiro render; resiliente a remount/reload.
function readIntroSeen(): boolean {
  try { return sessionStorage.getItem('cronossom:v8-intro-seen') === 'yes' }
  catch { return false }
}

/**
 * EXPERIMENTO V8: apenas /?cr-stage=v8, sem tocar na persistência local.
 * O design não depende de WebGL, vídeo ou uma animação contínua.
 * Em modo econômico, o navegador usa rolagem nativa e GSAP atua apenas
 * durante o deslocamento. Lenis fica reservado ao modo cinematográfico.
 */
export function ExperienceV8({
  onCreate, onTemplates, onSchedules, onTrash, onSettings, mode, setMode,
}: ExperienceV8Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<HTMLElement>(null)
  const drawerRef = useRef<HTMLDivElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const [unlocked, setUnlocked] = useState(readIntroSeen)
  const [menuOpen, setMenuOpen] = useState(false)
  const [cinematic, setCinematic] = useState(false)

  const reveal = useCallback(() => {
    setUnlocked(true)
    try { sessionStorage.setItem('cronossom:v8-intro-seen', 'yes') } catch { /* estado local suficiente */ }
  }, [])

  useEffect(() => {
    // Ao retornar, o estado já estará desbloqueado desde o primeiro render.
    if (!readIntroSeen()) return
    const id = requestAnimationFrame(() => workspaceRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' }))
    return () => cancelAnimationFrame(id)
  }, [])

  const skipIntro = useCallback(() => {
    // Pular é imediato; explorar mantém a animação normal, quando permitida.
    reveal()
    workspaceRef.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
  }, [reveal])

  const exploreIntro = useCallback(() => {
    reveal()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    workspaceRef.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'start' })
  }, [reveal])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const story = root.querySelector<HTMLElement>('.cr8-story')
    if (!story) return
    const update = () => {
      // Um desbloqueio só: não pisca nem oculta o menu durante o scroll para cima.
      const viewport = Math.max(1, window.innerHeight)
      const displacement = Math.max(0, -story.getBoundingClientRect().top)
      if (displacement > viewport * 0.62) reveal()
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [reveal])

  useEffect(() => {
    if (!menuOpen) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const menuButton = menuButtonRef.current
    const drawer = drawerRef.current
    drawer?.querySelector<HTMLButtonElement>('button')?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setMenuOpen(false)
        return
      }
      if (event.key !== 'Tab' || !drawer) return
      const targets = Array.from(drawer.querySelectorAll<HTMLElement>('button, select, [tabindex="0"]'))
        .filter((el) => !el.hasAttribute('disabled') && el.getClientRects().length > 0)
      if (!targets.length) return
      const first = targets[0]
      const last = targets[targets.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      // Quando o diálogo fecha, o foco retorna para o controle que o abriu.
      if (previouslyFocused?.isConnected) previouslyFocused.focus({ preventScroll: true })
      else if (menuButton?.isConnected) menuButton.focus({ preventScroll: true })
    }
  }, [menuOpen])

  useEffect(() => {
    const root = rootRef.current
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let cancelled = false
    let cleanup: (() => void) | undefined
    void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([gsapMod, triggerMod]) => {
      if (cancelled) return
      const gsap = gsapMod.gsap
      const ScrollTrigger = triggerMod.ScrollTrigger
      gsap.registerPlugin(ScrollTrigger)
      const ctx = gsap.context(() => {
        // Entrada única: sem loops nem renderização de quadros desnecessários.
        gsap.from('.cr8-eyebrow', { y: 9, opacity: 0.35, duration: 0.5, ease: 'power2.out' })
        gsap.from('.cr8-emblem-front', { y: 16, scale: 0.94, opacity: 0.24, duration: 0.85, delay: 0.08, ease: 'power2.out' })
        gsap.from('.cr8-hero-copy > *', { y: 15, opacity: 0.35, duration: 0.7, stagger: 0.1, delay: 0.14, ease: 'power2.out' })
        const timeline = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            trigger: '.cr8-story',
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
          },
        })
        timeline
          .to('.cr8-emblem', { scale: 1.32, yPercent: -12, rotation: -3, duration: 1 }, 0)
          .to('.cr8-emblem-depth', { x: 22, y: 14, opacity: 0.27, duration: 1 }, 0)
          .to('.cr8-halo', { scale: 1.65, opacity: 0.37, duration: 1 }, 0)
          .to('.cr8-hero-copy', { yPercent: -37, opacity: 0.07, duration: 0.8 }, 0.2)
          .to('.cr8-scroll-hint', { y: -36, opacity: 0, duration: 0.4 }, 0.16)
        gsap.from('.cr8-workspace-heading > *', {
          opacity: 0, y: 22, stagger: 0.085, duration: 0.6, ease: 'power2.out',
          scrollTrigger: { trigger: '.cr8-workspace', start: 'top 78%', once: true },
        })
      }, root)
      cleanup = () => ctx.revert()
      ScrollTrigger.refresh()
    }).catch(() => {
      // Scroll nativo e interface legível são o fallback integral.
    })
    return () => {
      cancelled = true
      cleanup?.()
    }
  }, [])

  useEffect(() => {
    if (!cinematic || window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        !window.matchMedia('(pointer: fine) and (min-width: 960px)').matches) return
    let cancelled = false
    let destroy: (() => void) | undefined
    void import('lenis').then(({ default: Lenis }) => {
      if (cancelled) return
      const instance = new Lenis({ duration: 1.05, smoothWheel: true, wheelMultiplier: 0.85 })
      let frameId = 0
      const frame = (now: number) => {
        instance.raf(now)
        frameId = window.requestAnimationFrame(frame)
      }
      frameId = window.requestAnimationFrame(frame)
      destroy = () => {
        window.cancelAnimationFrame(frameId)
        instance.destroy()
      }
    }).catch(() => { /* scroll nativo continua funcional */ })
    return () => { cancelled = true; destroy?.() }
  }, [cinematic])

  const actions: Record<(typeof menuItems)[number]['key'], () => void> = {
    create: onCreate, templates: onTemplates, schedules: onSchedules,
    trash: onTrash, settings: onSettings,
  }

  return (
    <div className="cr8" ref={rootRef}>
      <div className="cr8-story">
        <section className="cr8-stage" aria-labelledby="cr8-title">
          <div className="cr8-halo" aria-hidden="true" />
          <p className="cr8-eyebrow">CRONOSSOM <span aria-hidden="true">—</span> SONOPLASTIA</p>
          <div className="cr8-emblem" aria-hidden="true">
            <img className="cr8-emblem-depth" src="/cronossom-hero-mark.svg" alt="" width="250" height="338" />
            <img className="cr8-emblem-front" src="/cronossom-hero-mark.svg" alt="" width="250" height="338" />
          </div>
          <div className="cr8-hero-copy">
            <h1 id="cr8-title">O tempo encontra o som.</h1>
            <p>Planeje a programação. Organize cada detalhe. Deixe o som acontecer.</p>
            <div className="cr8-actions">
              <button type="button" className="cr8-primary" onClick={onCreate}>Criar cronograma</button>
              <button type="button" className="cr8-secondary" onClick={onSchedules}>Meus cronogramas</button>
            </div>
          </div>
          <button className="cr8-scroll-hint" type="button" onClick={exploreIntro}>
            Explorar a experiência <span aria-hidden="true">↓</span>
          </button>
          <button className="cr8-skip" type="button" onClick={skipIntro}>Pular abertura</button>
        </section>
      </div>

      <header className={`cr8-topnav${unlocked ? ' cr8-topnav--visible' : ''}`} aria-hidden={!unlocked}>
        {unlocked && (
          <nav className="cr8-topnav-inner" aria-label="Navegação contextual">
            <button type="button" className="cr8-wordmark" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
              CRONOSSOM
            </button>
            <div className="cr8-topnav-actions">
              <label className="cr8-setting">
                <span>Tema</span>
                <select aria-label="Tema da interface" value={mode} onChange={(event) => setMode(event.target.value as ThemeMode)}>
                  <option value="system">Automático</option><option value="light">Claro</option><option value="dark">Escuro</option>
                </select>
              </label>
              <label className="cr8-setting cr8-motion-setting">
                <span>Rolagem</span>
                <select aria-label="Modo de rolagem" value={cinematic ? 'cinematic' : 'economy'} onChange={(event) => setCinematic(event.target.value === 'cinematic')}>
                  <option value="economy">Econômica</option><option value="cinematic">Cinematográfica</option>
                </select>
              </label>
              <button type="button" className="cr8-menu-trigger" ref={menuButtonRef}
                aria-expanded={menuOpen} aria-haspopup="dialog" onClick={() => setMenuOpen(true)}>
                Menu <span aria-hidden="true">☰</span>
              </button>
            </div>
          </nav>
        )}
      </header>

      <section className="cr8-workspace" ref={workspaceRef} aria-label="Espaço de trabalho">
        <div className="cr8-workspace-heading">
          <p className="cr8-section-label">01 / ESPAÇO DE TRABALHO</p>
          <h2>Organização que deixa a programação respirar.</h2>
          <p>As ferramentas de sempre, com espaço para o que realmente importa.</p>
        </div>
        <div className="cr8-quick-actions">
          <button type="button" onClick={onCreate}><span>01 / PLANEJAR</span><strong>Nova programação</strong><small>Comece por um modelo ou texto livre.</small></button>
          <button type="button" onClick={onTemplates}><span>02 / ORGANIZAR</span><strong>Modelos</strong><small>Consulte as estruturas disponíveis.</small></button>
          <button type="button" onClick={onSchedules}><span>03 / RETOMAR</span><strong>Histórico</strong><small>Continue de onde parou.</small></button>
        </div>
        <p className="cr8-lab-label">PRÉVIA V8 · os dados reais da Home continuam logo abaixo</p>
      </section>

      {menuOpen && unlocked && (
        <div className="cr8-menu-layer">
          <button type="button" className="cr8-menu-scrim" aria-label="Fechar menu" onClick={() => setMenuOpen(false)} />
          <div className="cr8-menu-dialog" role="dialog" aria-modal="true" aria-label="Navegação do CRONOSSOM" ref={drawerRef}>
            <div className="cr8-menu-title"><strong>Navegação</strong><button type="button" onClick={() => setMenuOpen(false)} aria-label="Fechar menu">×</button></div>
            {menuItems.map(({ key, label }) => (
              <button type="button" className="cr8-menu-link" key={key} onClick={() => { setMenuOpen(false); actions[key]() }}>{label}<span aria-hidden="true">↗</span></button>
            ))}
            <p className="cr8-menu-note">Seus cronogramas permanecem armazenados neste dispositivo.</p>
          </div>
        </div>
      )}
    </div>
  )
}
