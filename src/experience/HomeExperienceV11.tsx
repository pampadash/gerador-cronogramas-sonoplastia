import { useCallback, useEffect, useRef, useState } from 'react'
import './experience-v10.css'
import './experience-v11.css'

type HomeExperienceV11Props = {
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

function storedMotionOverride(): boolean {
  try { return sessionStorage.getItem('cronossom:full-motion-consent') === 'yes' }
  catch { return false }
}
function isMotionReduced(): boolean {
  return matchMedia('(prefers-reduced-motion: reduce)').matches && document.documentElement.dataset.crMotion !== 'full'
}

/**
 * O progresso visual acompanha a rolagem real, sem vídeo ou WebGL.
 * A preferência de movimento fica na sessão; a narrativa não é pulada
 * ao voltar à Home.
 */
export function HomeExperienceV11({ onCreate, onSchedules, onTemplates }: HomeExperienceV11Props) {
  const storyRef = useRef<HTMLDivElement>(null)
  const workspaceRef = useRef<HTMLElement>(null)
  const [motionOptIn, setMotionOptIn] = useState(storedMotionOverride)
  const [systemReduced, setSystemReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)

  // A preferência do SO permanece como padrão. Uma escolha explícita vale
  // somente para esta sessão; não altera o Windows nem os dados do usuário.
  useEffect(() => {
    const root = document.documentElement
    if (motionOptIn) root.dataset.crMotion = 'full'
    else delete root.dataset.crMotion
    window.dispatchEvent(new Event('cr11:motion'))
  }, [motionOptIn])

  useEffect(() => {
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setSystemReduced(mq.matches)
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  const toggleMotion = useCallback(() => {
    const next = !motionOptIn
    try {
      if (next) sessionStorage.setItem('cronossom:full-motion-consent', 'yes')
      else sessionStorage.removeItem('cronossom:full-motion-consent')
    } catch { /* sem persistência, o estado local continua utilizável */ }
    setMotionOptIn(next)
  }, [motionOptIn])

  const scrollToWorkspace = useCallback((animate = true) => {
    const reduced = isMotionReduced()
    workspaceRef.current?.scrollIntoView({ behavior: animate && !reduced ? 'smooth' : 'instant', block: 'start' })
  }, [])

  const scrollOneScene = useCallback(() => {
    const story = storyRef.current
    if (!story) return
    const next = Math.max(120, window.innerHeight * .36)
    window.scrollTo({ top: window.scrollY + next, behavior: isMotionReduced() ? 'instant' : 'smooth' })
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
    let departure = 0
    let lastFrameAt = 0
    let lastChapter = -1
    let travel = Math.max(1, story.offsetHeight - innerHeight)
    const shouldReduce = () => reduced.matches && document.documentElement.dataset.crMotion !== 'full'

    const apply = (p: number) => {
      const s = story.style
      // Quatro capítulos continuam sincronizados ao scroll (sem loops contínuos).
      // DA/UI-06B.1 — storyboarding espacial: cada camada nasce abaixo,
      // cruza o palco e sai acima; o envelope acompanha a trajetória.
      const layer = (start: number, settle: number, depart: number, finish: number,
                     entry = 108, exit = -114) =>
        mix(entry, 0, smoothstep(p, start, settle)) + mix(0, exit, smoothstep(p, depart, finish))
      const introY = mix(0, -112, smoothstep(p, .13, .37))
      const timeY = layer(.13, .34, .43, .56)
      const soundY = layer(.42, .62, .69, .84, 116, -116)
      const actionY = mix(108, 0, smoothstep(p, .71, .9))
      const markDepth = smoothstep(p, .09, .88)
      // Duas voltas inteiras, distribuídas ao longo de 100% do scroll.
      const markTurn = smoothstep(p, 0, 1)
      const midClearance = smoothstep(p, .07, .34)
      s.setProperty('--cr10-p', p.toFixed(4))
      s.setProperty('--cr10-progress-width', `${(p * 100).toFixed(2)}%`)
      s.setProperty('--cr10-logo-y', '0vh')
      s.setProperty('--cr10-logo-scale', (mix(1, .52, midClearance) + mix(0, .07, smoothstep(p, .78, 1))).toFixed(4))
      s.setProperty('--cr16b-mark-opacity', '1')
      const intro = 1 - smoothstep(p, .19, .35)
      const time = smoothstep(p, .13, .29) * (1 - smoothstep(p, .43, .56))
      const sound = smoothstep(p, .42, .58) * (1 - smoothstep(p, .69, .84))
      const action = smoothstep(p, .71, .85)
      const stageExit = 1 - smoothstep(departure, .10, .85)
      s.setProperty('--cr10-intro-opacity', intro.toFixed(3))
      s.setProperty('--cr10-ch2-opacity', time.toFixed(3))
      s.setProperty('--cr10-ch3-opacity', sound.toFixed(3))
      s.setProperty('--cr10-ch4-opacity', (action * stageExit).toFixed(3))
      s.setProperty('--cr18-intro-blur', `${mix(4, 0, intro).toFixed(1)}px`)
      const frameAlpha = 1 - smoothstep(p, .04, .28)
      s.setProperty('--cr18-frame-alpha', (frameAlpha * stageExit).toFixed(3))
      s.setProperty('--cr18-frame-blur', `${mix(3, 0, frameAlpha).toFixed(1)}px`)
      s.setProperty('--cr18-stage-alpha', stageExit.toFixed(3))
      s.setProperty('--cr18-stage-blur', `${mix(4, 0, stageExit).toFixed(1)}px`)
      story.dataset.departing = departure > .10 ? 'true' : 'false'
      s.setProperty('--cr16b-time-opacity', '1')
      s.setProperty('--cr16b-sound-opacity', '1')
      s.setProperty('--cr16b-action-opacity', '1')
      s.setProperty('--cr16c-intro-y', `${introY.toFixed(2)}vh`)
      s.setProperty('--cr16c-time-y', `${timeY.toFixed(2)}vh`)
      s.setProperty('--cr16c-sound-y', `${soundY.toFixed(2)}vh`)
      s.setProperty('--cr16c-action-y', `${actionY.toFixed(2)}vh`)
      // A marca desce, gira lateralmente no próprio eixo e termina imobilizada.
      s.setProperty('--cr16c-mark-down', `${mix(0, 17, markDepth).toFixed(2)}vh`)
      // Arco lateral discreto evita que a marca atravesse os títulos centrais.
      s.setProperty('--cr16c-mark-side', `${mix(0, 34, smoothstep(p, .06, .30)).toFixed(2)}vw`)
      s.setProperty('--cr16c-mark-side-mobile', `${mix(0, 33, smoothstep(p, .06, .30)).toFixed(2)}vw`)
      s.setProperty('--cr16c-mark-rotate-y', `${mix(0, 720, markTurn).toFixed(1)}deg`)
      s.setProperty('--cr16d-mark-z', `${mix(0, -108, midClearance).toFixed(1)}px`)
      s.setProperty('--cr16c-mark-rotate-x', `${mix(0, -16, smoothstep(p, .19, .76)).toFixed(1)}deg`)
      // Profundidades independentes das camadas ambientais (sem animação em loop).
      s.setProperty('--cr16c-grid-y', `${mix(0, -34, p).toFixed(2)}vh`)
      s.setProperty('--cr16c-details-y', `${mix(0, -22, p).toFixed(2)}vh`)
      s.setProperty('--cr16c-frame-y', `${mix(0, -52, p).toFixed(2)}vh`)
      s.setProperty('--cr16c-fog-near-y', `${mix(0, -42, p).toFixed(2)}vh`)
      s.setProperty('--cr16c-fog-far-y', `${mix(0, 24, p).toFixed(2)}vh`)
      // DA/UI-06D: envelope reversível, no mesmo relógio da narrativa.
      for (const [name, alpha] of [
        ['time', time], ['sound', sound], ['action', action * stageExit],
      ] as const) {
        s.setProperty(`--cr16d-${name}-entry`, alpha.toFixed(3))
        s.setProperty(`--cr16d-${name}-blur`, `${mix(4, 0, alpha).toFixed(1)}px`)
      }
      s.setProperty('--cr16b-wave-draw', `${mix(1600, 0, smoothstep(p, .44, .73)).toFixed(1)}`)
      const active = p < .28 ? 0 : p < .55 ? 1 : p < .81 ? 2 : 3
      if (active !== lastChapter) {
        chapters.forEach((chapter, i) => { chapter.inert = i !== active })
        story.dataset.chapter = String(active + 1)
        lastChapter = active
      }
    }

    const tick = () => {
      pending = 0
      // DA/UI-QA: conserva .28 por frame a 60 Hz, compensando o tempo real.
      // Um frame atrasado recupera o progresso; nao cria frames adicionais.
      const now = performance.now()
      const elapsed = Math.max(0, now - lastFrameAt)
      lastFrameAt = now
      const alpha = 1 - Math.pow(.72, elapsed / (1000 / 60))
      const delta = target - displayed
      displayed = Math.abs(delta) < .0008 ? target : displayed + delta * alpha
      const settled = Math.abs(target - displayed) <= .0006
      if (settled) displayed = target
      apply(displayed)
      if (!settled) pending = requestAnimationFrame(tick)
      else story.dataset.animating = 'false'
    }

    const schedule = () => {
      if (shouldReduce()) return
      const bounds = story.getBoundingClientRect()
      travel = Math.max(1, bounds.height - window.innerHeight)
      target = clamp(-bounds.top / travel)
      departure = clamp((window.innerHeight - bounds.bottom) / Math.max(1, window.innerHeight))
      story.dataset.animating = 'true'
      if (!pending) {
        lastFrameAt = performance.now()
        pending = requestAnimationFrame(tick)
      }
    }

    const resize = () => {
      travel = Math.max(1, story.offsetHeight - innerHeight)
      if (!shouldReduce()) schedule()
    }

    const updatePreference = () => {
      travel = Math.max(1, story.offsetHeight - innerHeight)
      story.dataset.motion = shouldReduce() ? 'reduced' : 'full'
      if (pending) cancelAnimationFrame(pending)
      pending = 0
      lastFrameAt = 0
      if (shouldReduce()) {
        displayed = target = departure = 0
        apply(0)
        story.dataset.animating = 'false'
      } else schedule()
    }

    let pointerFrame = 0
    let x = 0, y = 0
    const onPointer = (event: PointerEvent) => {
      if (!pointer.matches || shouldReduce()) return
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
    const onMotionChanged = () => {
      updatePreference()
      requestAnimationFrame(() => { if (story.isConnected) resize() })
    }
    window.addEventListener('cr11:motion', onMotionChanged)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      reduced.removeEventListener('change', updatePreference)
      window.removeEventListener('cr11:motion', onMotionChanged)
      if (pending) cancelAnimationFrame(pending)
      if (pointerFrame) cancelAnimationFrame(pointerFrame)
    }
  }, [])

  return (
    <>
      <div className="cr10-story cr11-story" data-chapter="1" data-ready="false" ref={storyRef} role="group" aria-label="Experiência de abertura CRONOSSOM">
        <section className="cr10-stage" aria-labelledby="cr10-hero-title">
          {/* DA/UI-06B: a marca original é o protagonista; as camadas são leves, sem vídeo. */}
          <div className="cr16b-environment" aria-hidden="true">
            <div className="cr16b-glow" />
            <div className="cr16b-fine-grid" />
            <div className="cr16c-fog cr16c-fog--far" />
            <div className="cr16c-fog cr16c-fog--near" />
            <div className="cr16b-stage-frame">
              <span>CR / 01</span><span>ORGANIZAÇÃO · SONOPLASTIA</span>
            </div>
            <div className="cr16b-timeline" aria-hidden="true">
              <span className="cr16b-rail-caption">PROGRAMAÇÃO / SEQUÊNCIA</span>
              <div className="cr16b-track">
                <div className="cr16b-track-item"><i>01</i><b /><span>Modelo</span><em>01 / 04</em></div>
                <div className="cr16b-track-item"><i>02</i><b /><span>Responsáveis</span><em>02 / 04</em></div>
                <div className="cr16b-track-item"><i>03</i><b /><span>Revisão</span><em>03 / 04</em></div>
                <div className="cr16b-track-item"><i>04</i><b /><span>Compartilhar</span><em>04 / 04</em></div>
              </div>
            </div>
            <div className="cr16b-sound" aria-hidden="true">
              <span className="cr16b-sound-caption">SINAL / HARMONIA / PRECISÃO</span>
              <svg className="cr16b-waveform" viewBox="0 0 960 220" preserveAspectRatio="xMidYMid meet">
                <path className="cr16b-waveform-base" d="M0 110H960" />
                <path className="cr16b-waveform-main" d="M0 110 L50 110 L65 97 L80 123 L98 110 L145 110 L164 83 L181 139 L199 110 L245 110 L260 67 L276 153 L296 110 L350 110 L366 43 L380 179 L396 110 L432 110 L448 72 L464 148 L480 110 L515 110 L530 28 L547 191 L565 110 L610 110 L626 70 L645 150 L661 110 L712 110 L729 91 L743 129 L761 110 L815 110 L831 101 L844 119 L858 110 L960 110" />
                <path className="cr16b-waveform-echo" d="M0 110 C140 108 155 75 220 110 S345 145 410 110 S530 75 605 110 S730 145 795 110 S885 106 960 110" />
              </svg>
              <span className="cr16b-sound-caption cr16b-sound-caption--end">CH / 02 &nbsp;·&nbsp; 48 kHz</span>
            </div>
            <div className="cr16b-workflow" aria-hidden="true">
              <span className="cr16b-workflow-caption">PRONTO PARA TRANSFORMAR IDEIAS EM CRONOGRAMAS</span>
              <div className="cr16b-workflow-steps"><span><i>01</i> Modelo</span><b /><span><i>02</i> Cronograma</span><b /><span><i>03</i> Compartilhar</span></div>
            </div>
          </div>
          <div className="cr11-editorial-details" aria-hidden="true">
            <span className="cr11-detail cr11-detail--left">01 — ORGANIZAÇÃO DO TEMPO</span>
            <span className="cr11-detail cr11-detail--right">02 — PRECISÃO SONORA</span>
            <span className="cr11-detail-line" />
          </div>
          <div className="cr10-hud" aria-hidden="true"><span>CRONOSSOM</span><span>GERADOR DE CRONOGRAMAS PARA SONOPLASTIA</span></div>
          {(systemReduced || motionOptIn) && (
            <button type="button" className="cr11-motion-choice" onClick={toggleMotion} aria-pressed={motionOptIn}>
              {motionOptIn ? 'Desativar efeitos extras' : 'Ativar animações nesta sessão'}
            </button>
          )}
          <div className="cr10-sculpture" aria-hidden="true">
            {/* A camada de chegada é independente da rotação e não a interrompe. */}
            <div className="cr16d-mark-arrival">
              <div className="cr16b-mark-reveal">
                <img className="cr10-sculpture-front" src="/cronossom-logo.svg" width="250" height="338" alt="" />
              </div>
            </div>
          </div>

          <div className="cr10-chapter cr10-chapter--one">
            <span className="cr10-kicker">CRONOSSOM / O TEMPO EM HARMONIA</span>
            <h1 id="cr10-hero-title" tabIndex={-1}>O tempo encontra o som.</h1>
            <p>Organize cada momento com clareza, precisão e ritmo.</p>
            <div className="cr10-hero-actions">
              <button type="button" className="cr10-primary" onClick={onCreate}>Criar cronograma <span aria-hidden="true">↗</span></button>
              <button type="button" className="cr10-outline" onClick={onSchedules}>Meus cronogramas</button>
            </div>
          </div>
          <div className="cr10-chapter cr10-chapter--two" inert>
            <span className="cr10-kicker">01 / O TEMPO</span>
            <h2>Cada momento tem seu lugar.</h2>
            <p>Uma linha de tempo para cada pessoa, cada função e cada momento.</p>
          </div>
          <div className="cr10-chapter cr10-chapter--three" inert>
            <span className="cr10-kicker">02 / O SOM</span>
            <h2>Uma história em perfeita sintonia.</h2>
            <p>Da primeira nota ao último sinal, a equipe segue em sintonia.</p>
          </div>
          <div className="cr10-chapter cr10-chapter--four" inert>
            <span className="cr10-kicker">03 / AÇÃO</span>
            <h2>Planeje. Revise. Compartilhe.</h2>
            <p>Crie, revise e compartilhe com clareza, do planejamento à execução.</p>
            <button type="button" className="cr10-outline" onClick={onTemplates}>Explorar modelos <span aria-hidden="true">↗</span></button>
          </div>

          <div className="cr10-stage-footer">
            <button type="button" className="cr10-next" onClick={scrollOneScene}>Explorar a experiência <span aria-hidden="true">↓</span></button>
            <div className="cr10-steps" aria-hidden="true"><span>01</span><i><b/></i><span>04</span></div>
            <button type="button" className="cr10-skip" onClick={() => scrollToWorkspace(false)}>Ir ao espaço de trabalho</button>
          </div>
        </section>
      </div>
      <section className="cr10-workspace-bridge" ref={workspaceRef} aria-labelledby="cr11-workspace-title">
        <span className="cr10-workspace-eyebrow">SEU ESPAÇO DE TRABALHO</span>
        <h2 id="cr11-workspace-title">Do planejamento à execução.</h2>
        <p>Seus cronogramas e modelos, organizados em um só lugar.</p>
      </section>
    </>
  )
}
