import { useEffect, useRef } from 'react'
import './cinematic.css'

interface CinematicHeroProps {
  onCreate: () => void
  onSchedules: () => void
}

/**
 * Cena autoral do CRONOSSOM, limitada à Home. Não interfere no IndexedDB,
 * nos editores nem nos eventos globais do restante do aplicativo.
 */
export function CinematicHero({ onCreate, onSchedules }: CinematicHeroProps) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const section = root.current
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let mounted = true
    let dispose: (() => void) | undefined

    // Chunks carregados só ao visitar a Home; SplitText e GSAP Flip podem ser
    // utilizados futuramente em outras transições mediante validação de UX.
    void Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
      import('gsap/SplitText'),
      import('lenis'),
    ]).then(([gsapPackage, scrollPackage, splitPackage, lenisPackage]) => {
      if (!mounted) return
      const gsap = gsapPackage.gsap
      const ScrollTrigger = scrollPackage.ScrollTrigger
      const SplitText = splitPackage.SplitText
      const Lenis = lenisPackage.default
      gsap.registerPlugin(ScrollTrigger, SplitText)

      let split: InstanceType<typeof SplitText> | undefined
      const context = gsap.context(() => {
        const headline = section.querySelector<HTMLElement>('.cr-hero-title')
        if (headline && window.innerWidth > 520) {
          split = SplitText.create(headline, { type: 'lines', linesClass: 'cr-hero-line' })
          gsap.from(split.lines, { yPercent: 48, opacity: 0, duration: 0.88, stagger: 0.11, ease: 'power3.out' })
        }

        gsap.from('.cr-hero-mark', { autoAlpha: 0, y: 18, scale: 0.94, duration: 1.04, delay: 0.15, ease: 'power3.out' })
        gsap.from('.cr-hero-cta', { opacity: 0.65, y: 12, duration: 0.55, delay: 0.12, stagger: 0.06, ease: 'power2.out' })

        const planes = [
          { selector: '.cr-plane--depth', distance: -14 },
          { selector: '.cr-plane--veil', distance: -36 },
          { selector: '.cr-plane--timeline', distance: -62 },
          { selector: '.cr-plane--foreground', distance: -94 },
        ]
        for (const plane of planes) {
          gsap.to(plane.selector, {
            y: plane.distance,
            ease: 'none',
            scrollTrigger: { trigger: section, start: 'top top', end: 'bottom top', scrub: 0.85 },
          })
        }
        gsap.to('.cr-hero-mark', {
          scale: 0.82,
          y: -23,
          ease: 'none',
          scrollTrigger: { trigger: section, start: '20% top', end: 'bottom top', scrub: 0.85 },
        })
        // Os cartões existentes da Home continuam consumindo dados reais.
        gsap.from('.stats-grid > .stat-card', {
          y: 18, autoAlpha: 0, duration: 0.65, stagger: 0.09, ease: 'power2.out',
          scrollTrigger: { trigger: '.stats-grid', start: 'top 92%', once: true },
        })
      }, section.closest('.page-stack') ?? section)

      // A suavização afeta APENAS a Home e somente ponteiros finos.
      // Sem interceptar touch, rolagem por teclado nem editores.
      const canSmooth = window.matchMedia('(pointer: fine) and (min-width: 900px)').matches
      let lenis: InstanceType<typeof Lenis> | undefined
      let tick: ((time: number) => void) | undefined
      if (canSmooth) {
        lenis = new Lenis({ autoRaf: false, smoothWheel: true, lerp: 0.12, wheelMultiplier: 0.9 })
        lenis.on('scroll', ScrollTrigger.update)
        const runningLenis = lenis
        tick = (seconds: number) => runningLenis.raf(seconds * 1000)
        gsap.ticker.add(tick)
      }

      dispose = () => {
        if (tick) gsap.ticker.remove(tick)
        lenis?.destroy()
        context.revert()
        split?.revert()
        ScrollTrigger.refresh()
      }
    }).catch((error: unknown) => {
      // A Home permanece operante mesmo se módulos de animação falharem.
      if (mounted) console.warn('Movimento da Home indisponível; interface estática preservada.', error)
    })

    return () => {
      mounted = false
      dispose?.()
    }
  }, [])

  return (
    <section className="cr-hero" ref={root} aria-labelledby="cr-hero-heading">
      <div className="cr-scene" aria-hidden="true">
        <div className="cr-plane cr-plane--depth"><span className="cr-plane-inner" /></div>
        <div className="cr-plane cr-plane--veil"><span className="cr-plane-inner" /></div>
        <div className="cr-plane cr-plane--timeline"><span className="cr-plane-inner" /></div>
        <div className="cr-plane cr-plane--foreground"><span className="cr-plane-inner" /></div>
      </div>
      <div className="cr-hero-layout">
        <p className="cr-hero-eyebrow">CRONOSSOM <span aria-hidden="true">/</span> SONOPLASTIA</p>
        <h2 id="cr-hero-heading" className="cr-hero-title">O tempo encontra o som.</h2>
        <p className="cr-hero-summary">Cronogramas precisos para cada programação.</p>
        <div className="cr-hero-row">
          <button type="button" className="cr-hero-cta cr-hero-cta--primary" onClick={onCreate}>
            <span className="cr-hero-cta-lens" aria-hidden="true">+</span>
            <span className="cr-hero-cta-copy"><strong>Criar cronograma</strong>{' '}<small>Iniciar programação</small></span>
            <span className="cr-hero-cta-end" aria-hidden="true">↗</span>
          </button>
          <div className="cr-hero-mark" aria-hidden="true">
            <span className="cr-hero-mark-rim" />
            <img src="/cronossom-hero-mark.svg" alt="" width="125" height="169" draggable={false} />
          </div>
          <button type="button" className="cr-hero-cta cr-hero-cta--secondary" onClick={onSchedules}>
            <span className="cr-hero-cta-lens" aria-hidden="true">≡</span>
            <span className="cr-hero-cta-copy"><strong>Meus cronogramas</strong>{' '}<small>Continuar trabalho</small></span>
            <span className="cr-hero-cta-end" aria-hidden="true">↗</span>
          </button>
        </div>
        <p className="cr-hero-footnote">Um espaço de organização. Todos os seus dados permanecem neste dispositivo.</p>
      </div>
    </section>
  )
}
