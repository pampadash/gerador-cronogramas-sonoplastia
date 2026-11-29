import { useCallback, useEffect, useRef } from 'react'
import './experience-v10.css'

type HomeExperienceV10Props = {
  onCreate: () => void
  onSchedules: () => void
  onTemplates: () => void
}

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const smoothstep = (p: number, a: number, b: number) => {
  const t = range(p, a, b)
  return t * t * (3 - 2 * t)
}
const mix = (a: number, b: number, p: number) => a + (b - a) * p

/**
 * V10: o progresso visual é diretamente associado ao scroll real.
 * Sem vídeo, WebGL ou ciclo permanente quando a página está parada.
 * Não usa sessionStorage: voltar à Home não pode esconder a narrativa.
 */
export function HomeExperienceV10({ onCreate, onSchedules, onTemplates }: HomeExperienceV10Props) {
  const storyRef = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<HTMLDivElement>(null)

  const scrollToWorkspace = useCallback((animate = true) => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    workspaceRef.current?.scrollIntoView({ behavior: animate && !reduced ? 'smooth' : 'instant', block: 'start' })
  }, [])

  const scrollOneScene = useCallback(() => {
    const story = storyRef.current
    if (!story) return
    const next = Math.max(220, window.innerHeight * .88)
    window.scrollTo({ top: window.scrollY + next, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [])

  useEffect(() => {
    const story = storyRef.current
    if (!story) return
    const chapters = Array.from(story.querySelectorAll<HTMLElement>('.cr10-chapter'))
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 960px)')
    let pending = 0
    let displayed = 0
    let target = 0
    let lastChapter = -1
    let travel = Math.max(1, story.offsetHeight - innerHeight)

    const apply = (p: number) => {
      const s = story.style
      const reveal2 = smoothstep(p, .19, .31) * (1 - smoothstep(p, .42, .52))
      const reveal3 = smoothstep(p, .48, .59) * (1 - smoothstep(p, .70, .79))
      const reveal4 = smoothstep(p, .76, .87)
      s.setProperty('--cr10-p', p.toFixed(4))
      s.setProperty('--cr10-logo-scale', mix(1, 1.68, smoothstep(p, .05, .29)).toFixed(4))
      s.setProperty('--cr10-logo-reduce', mix(1, .40, smoothstep(p, .42, .85)).toFixed(4))
      s.setProperty('--cr10-logo-x', `${mix(0, innerWidth > 760 ? -24 : 0, smoothstep(p, .48, .82)).toFixed(1)}vw`)
      s.setProperty('--cr10-logo-y', `${mix(0, -21, smoothstep(p, .17, .72)).toFixed(1)}vh`)
      s.setProperty('--cr10-logo-rotate', `${mix(-3, 9, smoothstep(p, .18, .75)).toFixed(2)}deg`)
      s.setProperty('--cr10-orbit-rotate', `${mix(-12, 105, p).toFixed(2)}deg`)
      s.setProperty('--cr10-grid-shift', `${(p * -165).toFixed(2)}px`)
      s.setProperty('--cr10-wave-shift', `${(p * 98).toFixed(2)}px`)
      s.setProperty('--cr10-track-shift', `${(p * -155).toFixed(2)}px`)
      s.setProperty('--cr10-progress-width', `${(p * 100).toFixed(2)}%`)
      s.setProperty('--cr10-intro-opacity', (1 - smoothstep(p, .18, .31)).toFixed(3))
      s.setProperty('--cr10-ch2-opacity', reveal2.toFixed(3))
      s.setProperty('--cr10-ch3-opacity', reveal3.toFixed(3))
      s.setProperty('--cr10-ch4-opacity', reveal4.toFixed(3))
      s.setProperty('--cr10-score-opacity', (smoothstep(p, .20, .31) * (1 - smoothstep(p, .65, .84))).toFixed(3))
      s.setProperty('--cr10-gate-opacity', smoothstep(p, .72, .93).toFixed(3))
      const active = p < .25 ? 0 : p < .48 ? 1 : p < .77 ? 2 : 3
      if (active !== lastChapter) {
        chapters.forEach((chapter, i) => { chapter.inert = i !== active })
        story.dataset.chapter = String(active + 1)
        lastChapter = active
      }
    }

    const tick = () => {
      pending = 0
      // Amortecimento leve, somente enquanto o scroll realmente muda.
      const delta = target - displayed
      displayed = Math.abs(delta) < .0008 ? target : displayed + delta * .28
      apply(displayed)
      if (Math.abs(target - displayed) > .0006) pending = requestAnimationFrame(tick)
      else story.dataset.animating = 'false'
    }

    const schedule = () => {
      if (reduced.matches) return
      const y = story.getBoundingClientRect().top
      target = clamp(-y / travel)
      story.dataset.animating = 'true'
      if (!pending) pending = requestAnimationFrame(tick)
    }

    const resize = () => {
      travel = Math.max(1, story.offsetHeight - innerHeight)
      if (!reduced.matches) schedule()
    }

    const updatePreference = () => {
      story.dataset.motion = reduced.matches ? 'reduced' : 'full'
      if (pending) cancelAnimationFrame(pending)
      pending = 0
      if (reduced.matches) {
        displayed = target = 0
        apply(0)
      } else schedule()
    }

    let pointerFrame = 0
    let x = 0, y = 0
    const onPointer = (event: PointerEvent) => {
      if (!pointer.matches || reduced.matches) return
      x = (event.clientX / Math.max(1, innerWidth) - .5) * 2
      y = (event.clientY / Math.max(1, innerHeight) - .5) * 2
      if (pointerFrame) return
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0
        story.style.setProperty('--cr10-pointer-x', `${(x * 13).toFixed(2)}px`)
        story.style.setProperty('--cr10-pointer-y', `${(y * 9).toFixed(2)}px`)
      })
    }

    // Nunca pular automaticamente por causa de uma sessão anterior.
    updatePreference()
    requestAnimationFrame(() => { if (story.isConnected) story.dataset.ready = 'true' })
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    reduced.addEventListener('change', updatePreference)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      reduced.removeEventListener('change', updatePreference)
      if (pending) cancelAnimationFrame(pending)
      if (pointerFrame) cancelAnimationFrame(pointerFrame)
    }
  }, [])

  return (
    <>
      <div className="cr10-story" data-chapter="1" data-ready="false" ref={storyRef} aria-label="Experiência de abertura CRONOSSOM">
        <section className="cr10-stage" aria-labelledby="cr10-hero-title">
          <div className="cr10-atmosphere" aria-hidden="true">
            <div className="cr10-backdrop-grid" />
            <div className="cr10-aura" />
            <div className="cr10-orbit cr10-orbit--outer" />
            <div className="cr10-orbit cr10-orbit--inner" />
            <div className="cr10-cue-rail cr10-cue-rail--left"><i/><i/><i/><i/><i/><i/><i/><i/></div>
            <div className="cr10-cue-rail cr10-cue-rail--right"><i/><i/><i/><i/><i/><i/><i/><i/></div>
            <svg className="cr10-wave cr10-wave--behind" viewBox="0 0 1200 300" preserveAspectRatio="none" focusable="false">
              <path d="M0 150 C95 150 95 150 136 150 S185 35 212 150 S285 232 316 150 S392 92 416 150 S475 218 509 150 S585 31 620 150 S692 233 724 150 S795 81 827 150 S895 186 930 150 S1009 39 1047 150 S1106 150 1200 150" />
              <path d="M0 150 C115 152 153 152 198 150 S279 105 315 150 S389 214 430 150 S500 129 539 150 S607 185 658 150 S733 93 772 150 S868 193 911 150 S1030 150 1200 150" />
            </svg>
            <div className="cr10-timeline-plate">
              <span>00:00</span><span>ABERTURA</span><span>PROGRAMAÇÃO</span><span>ENCERRAMENTO</span>
              <div className="cr10-timeline-track"><i/><i/><i/><i/><i/><i/><i/><i/></div>
            </div>
            <div className="cr10-workflow-lines"><i/><i/><i/><i/><i/></div>
            <div className="cr10-signal-label cr10-signal-label--left">01 / TEMPO</div>
            <div className="cr10-signal-label cr10-signal-label--right">02 / SOM</div>
          </div>
          <div className="cr10-hud" aria-hidden="true"><span>CRONOSSOM</span><span>SONOPLASTIA • EM SINTONIA</span></div>

          <div className="cr10-sculpture" aria-hidden="true">
            <img className="cr10-sculpture-depth" src="/cronossom-hero-mark.svg" width="250" height="338" alt="" />
            <img className="cr10-sculpture-front" src="/cronossom-hero-mark.svg" width="250" height="338" alt="" />
          </div>

          <div className="cr10-chapter cr10-chapter--one">
            <span className="cr10-kicker">O INÍCIO DE UMA PROGRAMAÇÃO</span>
            <h1 id="cr10-hero-title">O tempo encontra o som.</h1>
            <p>Transforme cada momento em uma programação que flui.</p>
            <div className="cr10-hero-actions">
              <button type="button" className="cr10-primary" onClick={onCreate}>Criar cronograma <span aria-hidden="true">↗</span></button>
              <button type="button" className="cr10-outline" onClick={onSchedules}>Meus cronogramas</button>
            </div>
          </div>
          <div className="cr10-chapter cr10-chapter--two" inert>
            <span className="cr10-kicker">01 / O TEMPO</span>
            <h2>Cada momento tem seu lugar.</h2>
            <p>Ordem e ritmo. Do primeiro sinal ao último acorde.</p>
          </div>
          <div className="cr10-chapter cr10-chapter--three" inert>
            <span className="cr10-kicker">02 / O SOM</span>
            <h2>Uma história em perfeita sintonia.</h2>
            <p>Organize os detalhes. Deixe a sonoplastia acontecer.</p>
          </div>
          <div className="cr10-chapter cr10-chapter--four" inert>
            <span className="cr10-kicker">03 / AÇÃO</span>
            <h2>Planeje. Revise. Compartilhe.</h2>
            <p>Suas ferramentas, sem distrações.</p>
            <button type="button" className="cr10-outline" onClick={onTemplates}>Explorar modelos <span aria-hidden="true">↗</span></button>
          </div>

          <div className="cr10-stage-footer">
            <button type="button" className="cr10-next" onClick={scrollOneScene}>Explorar a experiência <span aria-hidden="true">↓</span></button>
            <div className="cr10-steps" aria-hidden="true"><span>01</span><i><b/></i><span>04</span></div>
            <button type="button" className="cr10-skip" onClick={() => scrollToWorkspace(false)}>Ir ao espaço de trabalho</button>
          </div>
        </section>
      </div>
      <div className="cr10-workspace-bridge" ref={workspaceRef}>
        <span className="cr10-workspace-eyebrow">PRONTO PARA A PRÓXIMA PROGRAMAÇÃO</span>
        <h2>Agora, faça acontecer.</h2>
        <p>Continue com seus cronogramas salvos ou comece algo novo.</p>
      </div>
    </>
  )
}
