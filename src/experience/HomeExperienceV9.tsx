import { useCallback, useEffect, useRef } from 'react'
import './experience-v9.css'

type HomeExperienceV9Props = {
  onCreate: () => void
  onSchedules: () => void
  onTemplates: () => void
}

type Point = { x: number; y: number; scale: number; rotate: number }

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value))
const progressBetween = (value: number, start: number, end: number) => clamp((value - start) / (end - start))
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount

function logoPosition(progress: number, mobile: boolean): Point {
  // Três capítulos, com deslocamentos contidos para dispositivos modestos.
  if (progress <= 0.42) {
    const t = progressBetween(progress, 0, 0.42)
    return { x: 0, y: lerp(0, -66, t), scale: lerp(1, 1.34, t), rotate: lerp(0, -4, t) }
  }
  const t = progressBetween(progress, 0.42, 1)
  return {
    x: lerp(0, mobile ? -24 : -105, t),
    y: lerp(-66, mobile ? -112 : -142, t),
    scale: lerp(1.34, mobile ? 0.67 : 0.81, t),
    rotate: lerp(-4, 3, t),
  }
}

function readIntroSeen() {
  try { return sessionStorage.getItem('cronossom:v9-intro-seen') === 'yes' } catch { return false }
}

function markIntroSeen() {
  try { sessionStorage.setItem('cronossom:v9-intro-seen', 'yes') } catch { /* sem armazenamento */ }
}

/**
 * Home V9: nenhuma dependência em vídeo/WebGL, e nenhum loop de 60 FPS ocioso.
 * Só atualiza as camadas quando o scroll/resize realmente muda.
 * O layout operacional real continua sendo o HomePage do App.tsx.
 */
export function HomeExperienceV9({ onCreate, onSchedules, onTemplates }: HomeExperienceV9Props) {
  const storyRef = useRef<HTMLDivElement>(null)
  const anchorRef = useRef<HTMLDivElement>(null)

  const jumpToWorkspace = useCallback((smooth: boolean) => {
    markIntroSeen()
    const destination = anchorRef.current
    if (!destination) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    destination.scrollIntoView({ block: 'start', behavior: smooth && !reduced ? 'smooth' : 'instant' })
  }, [])

  const act = useCallback((action: () => void) => {
    markIntroSeen()
    action()
  }, [])

  useEffect(() => {
    const story = storyRef.current
    if (!story) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let currentChapter = ''
    const chapters = Array.from(story.querySelectorAll<HTMLElement>('.cr9-chapter'))

    const update = () => {
      frame = 0
      if (reducedMotion.matches) return
      const height = Math.max(1, story.offsetHeight - window.innerHeight)
      const progress = clamp(-story.getBoundingClientRect().top / height)
      const isMobile = window.innerWidth <= 700
      const logo = logoPosition(progress, isMobile)
      const style = story.style
      style.setProperty('--cr9-logo-x', `${logo.x.toFixed(2)}px`)
      style.setProperty('--cr9-logo-y', `${logo.y.toFixed(2)}px`)
      style.setProperty('--cr9-logo-scale', logo.scale.toFixed(4))
      style.setProperty('--cr9-logo-rotate', `${logo.rotate.toFixed(2)}deg`)
      style.setProperty('--cr9-ring-rotate', `${(progress * 42).toFixed(2)}deg`)
      style.setProperty('--cr9-back-shift', `${(progress * -120).toFixed(2)}px`)
      style.setProperty('--cr9-front-shift', `${(progress * 95).toFixed(2)}px`)
      style.setProperty('--cr9-halo-size', (1 + progress * 0.7).toFixed(3))
      const opening = 1 - progressBetween(progress, 0.09, 0.26)
      const middle = progressBetween(progress, 0.25, 0.41) * (1 - progressBetween(progress, 0.53, 0.68))
      const ending = progressBetween(progress, 0.65, 0.82)
      style.setProperty('--cr9-chapter-one', opening.toFixed(3))
      style.setProperty('--cr9-chapter-two', middle.toFixed(3))
      style.setProperty('--cr9-chapter-three', ending.toFixed(3))
      style.setProperty('--cr9-progress-width', `${(progress * 100).toFixed(2)}%`)
      const chapter = progress < 0.28 ? '1' : progress < 0.68 ? '2' : '3'
      if (chapter !== currentChapter) {
        story.dataset.chapter = chapter
        // As camadas fazem crossfade, mas somente o capítulo ativo recebe foco.
        chapters.forEach((node, index) => { node.inert = String(index + 1) !== chapter })
        currentChapter = chapter
      }
      if (progress > 0.84) markIntroSeen()
    }

    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update) }
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    reducedMotion.addEventListener('change', schedule)
    // Evita a cena parada mesmo quando um efeito CSS ou import GSAP falhar.
    schedule()
    let returnFrame = 0
    if (readIntroSeen()) {
      returnFrame = window.requestAnimationFrame(() => jumpToWorkspace(false))
    }
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      reducedMotion.removeEventListener('change', schedule)
      if (frame) window.cancelAnimationFrame(frame)
      if (returnFrame) window.cancelAnimationFrame(returnFrame)
    }
  }, [jumpToWorkspace])

  return (
    <>
      <div className="cr9-story" ref={storyRef} data-chapter="1" aria-label="Apresentação cinematográfica do CRONOSSOM">
        <section className="cr9-stage" aria-labelledby="cr9-main-title">
          <div className="cr9-layer cr9-layer--rear" aria-hidden="true" />
          <div className="cr9-layer cr9-layer--front" aria-hidden="true" />
          <div className="cr9-stage-halo" aria-hidden="true" />
          <div className="cr9-stage-ring" aria-hidden="true" />
          <div className="cr9-stage-topline" aria-hidden="true">
            <span>CRONOSSOM</span><span>O TEMPO · O SOM · A PROGRAMAÇÃO</span>
          </div>

          <div className="cr9-sculpture" aria-hidden="true">
            <div className="cr9-sculpture-enter">
              <img className="cr9-sculpture-depth" src="/cronossom-hero-mark.svg" alt="" width="250" height="338" />
              <img className="cr9-sculpture-front" src="/cronossom-hero-mark.svg" alt="" width="250" height="338" />
            </div>
          </div>

          <div className="cr9-chapter cr9-chapter--one">
            <span className="cr9-chapter-kicker">01 / UMA NOVA FORMA DE ORGANIZAR</span>
            <h1 id="cr9-main-title">O tempo encontra o som.</h1>
            <p>Uma programação precisa começa com espaço para pensar.</p>
            <div className="cr9-hero-actions">
              <button type="button" className="cr9-action-primary" onClick={() => act(onCreate)}>Criar cronograma <span aria-hidden="true">↗</span></button>
              <button type="button" className="cr9-action-outline" onClick={() => act(onSchedules)}>Meus cronogramas</button>
            </div>
          </div>
          <div className="cr9-chapter cr9-chapter--two" inert>
            <span className="cr9-chapter-kicker">02 / CONTROLE DE CADA ETAPA</span>
            <h2>Do primeiro momento ao último acorde.</h2>
            <p>Estrutura, clareza e ritmo para organizar o que acontece em cada programação.</p>
          </div>
          <div className="cr9-chapter cr9-chapter--three" inert>
            <span className="cr9-chapter-kicker">03 / PRONTO PARA COMEÇAR</span>
            <h2>Crie. Revise. Compartilhe.</h2>
            <p>Todas as ferramentas certas, sem tirar o foco do essencial.</p>
            <button type="button" className="cr9-action-outline" onClick={() => act(onTemplates)}>Conhecer os modelos <span aria-hidden="true">↗</span></button>
          </div>

          <div className="cr9-stage-bottom">
            <button type="button" className="cr9-next" onClick={() => window.scrollBy({ top: Math.max(window.innerHeight * 0.86, 260), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}>
              Explorar a experiência <span aria-hidden="true">↓</span>
            </button>
            <div className="cr9-progress" aria-hidden="true"><i /></div>
            <button type="button" className="cr9-skip" onClick={() => jumpToWorkspace(false)}>Pular introdução</button>
          </div>
        </section>
      </div>
      <div className="cr9-workspace-bridge" ref={anchorRef} aria-hidden="true">
        <p>SEU ESPAÇO DE TRABALHO</p>
        <span>Onde as ideias viram programação.</span>
      </div>
    </>
  )
}
