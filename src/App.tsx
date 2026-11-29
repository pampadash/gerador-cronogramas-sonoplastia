import { useEffect, useRef, useState, type ReactNode } from 'react'
import './App.css'
import { useTheme } from './theme/useTheme.ts'
import { CinematicHero } from './cinematic/CinematicHero.tsx'
import { ExperienceV8 } from './experience/ExperienceV8.tsx'
import { HomeExperienceV9 } from './experience/HomeExperienceV9.tsx'
import { SiteNavigationV9 } from './experience/SiteNavigationV9.tsx'
import { HomeExperienceV10 } from './experience/HomeExperienceV10.tsx'
import { SiteNavigationV10 } from './experience/SiteNavigationV10.tsx'
import { HomeExperienceV11 } from './experience/HomeExperienceV11.tsx'
import { SiteNavigationV11 } from './experience/SiteNavigationV11.tsx'
import { flushSync } from 'react-dom'
import { createBackupDocument } from './backup/exportBackup.ts'
import { createEncryptedBackupDownload } from './backup/exportEncryptedBackup.ts'
import { BackupAnalysisPanel } from './BackupAnalysisPanel.tsx'
import { validateVideoUrl } from './validation/videoUrl.ts'
import { getOfficialTemplate, type OfficialBlock } from './templates/officialTemplates.ts'
import { expandRemovedBlockIds, type TemplateDefinition } from './templates/templateDefinition.ts'
import { blockFields, readCustomTemplateDefinition } from './templates/customTemplates.ts'
import { TemplatesPage } from './TemplatesPage.tsx'
import { ConversionReview, VersionReview } from './EditorReview.tsx'
import { recognizeText, planConversion, type ConflictChoice, type ConversionResult } from './conversion/textConversion.ts'
import { reviewSchedule } from './validation/scheduleReview.ts'
import { formatWhatsAppSchedule, type BlockValues, type HymnValues, type MusicMessageValues, type AnnouncementValues } from './formatter/whatsappFormatter.ts'
import { prepareHistoricalDraft, prepareRecoveredDraft, useDraftAutosave } from './storage/useDraftAutosave.ts'
import { DraftRecovery } from './DraftRecovery.tsx'
import { OperationDialog, type OperationRequest } from './OperationDialog.tsx'
import type { EditableDraftRecord } from './storage/database.ts'
import { SchedulesPage } from './SchedulesPage.tsx'
import { TrashPage } from './TrashPage.tsx'
import { getHomeActivity, getCustomTemplates } from './storage/database.ts'
import type { ScheduleVersionRecord } from './backup/backupSchema.ts'

type Page = 'home' | 'create' | 'templates' | 'schedules' | 'trash' | 'settings'
type TemplateId = string

type IconName =
  | 'home'
  | 'calendar'
  | 'layers'
  | 'archive'
  | 'trash'
  | 'settings'
  | 'plus'
  | 'arrow-up-right'
  | 'clock'
  | 'shield'
  | 'file'
  | 'chevron-right'
  | 'menu'
  | 'x'
  | 'check'
  | 'lock'
  | 'download'
  | 'search'
  | 'sun'
  | 'music'
  | 'arrow-left'

const iconPaths: Record<IconName, ReactNode> = {
  home: <><path d="m3 10 9-7 9 7" /><path d="M5 9v11h14V9" /><path d="M9 20v-6h6v6" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /><path d="m9 15 2 2 4-4" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v11h14V9M10 13h4" /></>,
  trash: <><path d="M3 6h18M8 6V4h8v2m-11 0 1 15h12l1-15M10 11v6m4-6v6" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.1.9-1.1 1.9-1.4-.5a8 8 0 0 1-1.7 1l-.3 1.5h-2.2l-.3-1.5a8 8 0 0 1-1.7-1l-1.4.5-1.1-1.9 1.1-.9a7 7 0 0 1 0-2l-1.1-.9 1.1-1.9 1.4.5a8 8 0 0 1 1.7-1l.3-1.5h2.2l.3 1.5a8 8 0 0 1 1.7 1l1.4-.5 1.1 1.9-1.1.9a7 7 0 0 1 0 2Z" transform="translate(-1 -1) scale(1.08)" /></>,
  plus: <><path d="M12 5v14M5 12h14" /></>,
  'arrow-up-right': <><path d="M7 17 17 7M7 7h10v10" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  shield: <><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" /><path d="m9 12 2 2 4-4" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  'chevron-right': <path d="m9 18 6-6-6-6" />,
  menu: <><path d="M4 6h16M4 12h16M4 18h16" /></>,
  x: <><path d="m18 6-12 12M6 6l12 12" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 1 1 8 0v3" /></>,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5M12 15V3" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
  music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
  'arrow-left': <><path d="m12 19-7-7 7-7M5 12h14" /></>,
}

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {iconPaths[name]}
    </svg>
  )
}

const navigation: { id: Page; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Início', icon: 'home' },
  { id: 'create', label: 'Criar cronograma', icon: 'calendar' },
  { id: 'templates', label: 'Meus modelos', icon: 'layers' },
  { id: 'schedules', label: 'Meus cronogramas', icon: 'archive' },
  { id: 'trash', label: 'Lixeira', icon: 'trash' },
  { id: 'settings', label: 'Configurações e backup', icon: 'settings' },
]

const pageKickers: Record<Page, string> = {
  home: 'VISÃO DA PROGRAMAÇÃO',
  create: 'PREPARAÇÃO DO CULTO',
  templates: 'ESTRUTURAS REUTILIZÁVEIS',
  schedules: 'ARQUIVO DE PROGRAMAÇÕES',
  trash: 'RECUPERAÇÃO E EXCLUSÃO',
  settings: 'PRIVACIDADE E SEGURANÇA',
}

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  home: {
    title: 'Visão geral',
    subtitle: 'Uma visão clara das programações, dos modelos disponíveis e dos cronogramas que você acompanha.',
  },
  create: {
    title: 'Criar cronograma',
    subtitle: 'Escolha a estrutura do culto, organize cada momento e prepare uma versão pronta para revisão.',
  },
  templates: {
    title: 'Meus modelos',
    subtitle: 'Crie e aperfeiçoe estruturas reutilizáveis sem alterar os modelos oficiais.',
  },
  schedules: {
    title: 'Meus cronogramas',
    subtitle: 'Encontre programações anteriores, compare versões e retome seu trabalho com segurança.',
  },
  trash: {
    title: 'Lixeira',
    subtitle: 'Restaure registros quando necessário e revise cuidadosamente as exclusões definitivas.',
  },
  settings: {
    title: 'Configurações e backup',
    subtitle: 'Cuide dos dados deste dispositivo: exporte, proteja e confira backups antes de importar.',
  },
}

function App() {
  const { mode, setMode } = useTheme()

const [page, setPage] = useState<Page>(() => {
  // Os documentos legais vivem em URLs próprias; o retorno pode apontar a uma tela real da aplicação.
  const destination = new URLSearchParams(window.location.search).get('pagina')
  return destination === 'create' || destination === 'templates' || destination === 'schedules' || destination === 'trash' || destination === 'settings' ? destination : 'home'
})
const previewV8 = new URLSearchParams(window.location.search).get('cr-stage') === 'v8'
const useV9 = !['v8', 'legacy'].includes(new URLSearchParams(window.location.search).get('cr-stage') ?? '')
const useV10 = useV9 && new URLSearchParams(window.location.search).get('cr-stage') !== 'v9'
const useV11 = useV10 && new URLSearchParams(window.location.search).get('cr-stage') !== 'v10'
const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const focusAfterMenuNavigation = useRef(false)

  useEffect(() => {
    if (!focusAfterMenuNavigation.current || mobileMenuOpen) return
    focusAfterMenuNavigation.current = false
    document.querySelector<HTMLElement>('.page-heading h1')?.focus({ preventScroll: true })
  }, [page, mobileMenuOpen])

const [sessionId, setSessionId] = useState(() => {
  const storageKey = 'sonoplastia:active-draft-session'

  try {
    const existing = sessionStorage.getItem(storageKey)

    if (existing) return existing

    const created = crypto.randomUUID()
    sessionStorage.setItem(storageKey, created)
    return created
  } catch {
    return crypto.randomUUID()
  }
})

  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId | null>(() => {
    try {
      const stored = sessionStorage.getItem(`sonoplastia:draft-template:${sessionId}`)
      return stored && stored !== 'free-text' ? stored : null
    } catch {
      return null
    }
  })

  useEffect(() => {
    try {
      sessionStorage.setItem(`sonoplastia:draft-template:${sessionId}`, selectedTemplate ?? 'free-text')
    } catch {
      // A selecao continua disponivel em memoria.
    }
  }, [sessionId, selectedTemplate])

  // DA/UI-06C: referência e geração garantem limpeza nas navegações repetidas.
  const routeTransitionRef = useRef<ViewTransition | null>(null)
  const routeEpochRef = useRef(0)
  const routeFallbackRef = useRef<Animation | null>(null)

  function navigate(nextPage: Page, intent: 'standard' | 'hero-create' = 'standard') {
    const root = document.documentElement
    const epoch = ++routeEpochRef.current
    routeFallbackRef.current?.cancel()
    routeFallbackRef.current = null
    // Cancela apenas o snapshot anterior, sem alterar os dados da página.
    if (routeTransitionRef.current) {
      routeTransitionRef.current.skipTransition()
      routeTransitionRef.current = null
    }
    delete root.dataset.cr11RouteMotion
    delete root.dataset.cr17Morph

    if (nextPage === page) {
      setMobileMenuOpen(false)
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }

    const update = () => { setPage(nextPage); setMobileMenuOpen(false) }
    const focusDestination = () => {
      if (!useV11 || routeEpochRef.current !== epoch) return
      document.querySelector<HTMLElement>(nextPage === 'home' ? '#cr10-hero-title' : '.main-content .page-heading h1')?.focus({ preventScroll: true })
    }
    const scrollTop = () => window.scrollTo({ top: 0, behavior: 'instant' })
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches && root.dataset.crMotion !== 'full'
    // WebKit apresentou crashes ao compor snapshots de rotas consecutivas.
    // Mantém o fallback WAAPI nesse motor até revalidar a transição nativa.
    const ua = navigator.userAgent
    const webkitEngine = /AppleWebKit/i.test(ua) && !/(Chrome|Chromium|Edg|OPR)\//i.test(ua)
    const nativeTransition = typeof document.startViewTransition === 'function' && !webkitEngine

    // Fallback V11: saída e entrada finitas, sem bloquear dados nem reaplicar rota obsoleta.
    const fallback = () => {
      const content = () => document.querySelector<HTMLElement>(
        page === 'home' ? '.cr11-layout .cr10-stage' : '.cr11-layout .main-content')
      const previous = content()
      const commit = () => {
        if (routeEpochRef.current !== epoch) return
        routeFallbackRef.current = null
        flushSync(update)
        scrollTop()
        const incoming = document.querySelector<HTMLElement>(nextPage === 'home'
          ? '.cr11-layout .cr10-stage' : '.cr11-layout .main-content')
        if (!incoming || typeof incoming.animate !== 'function') { focusDestination(); return }
        const arrival = incoming.animate([
          { opacity: 0, translate: '0 14px', filter: 'blur(4px)' },
          { opacity: 1, translate: '0 0', filter: 'blur(0px)' },
        ], { duration: 340, easing: 'cubic-bezier(.22,.76,.18,1)' })
        routeFallbackRef.current = arrival
        const finish = () => {
          if (routeEpochRef.current !== epoch) return
          routeFallbackRef.current = null
          focusDestination()
        }
        void arrival.finished.then(finish, finish)
      }
      if (!previous || typeof previous.animate !== 'function') { commit(); return }
      const exit = previous.animate([
        { opacity: 1, translate: '0 0', filter: 'blur(0px)' },
        { opacity: 0, translate: '0 -10px', filter: 'blur(4px)' },
      ], { duration: 160, easing: 'ease-in', fill: 'forwards' })
      routeFallbackRef.current = exit
      void exit.finished.then(() => { exit.cancel(); commit() }, () => { /* navegação substituída */ })
    }

    if (useV9 && !reducedMotion && nativeTransition) {
      // Somente a V11 ativa nomes compartilhados; as versões legadas mantêm o fluxo original.
      if (useV11) {
        const source = intent === 'hero-create' && page === 'home' && nextPage === 'create'
          ? document.querySelector<HTMLElement>('.cr10-chapter--one:not([inert]) .cr10-primary')
          : null
        const visibleSource = source && source.getBoundingClientRect().width > 0
        root.dataset.cr17Morph = visibleSource ? 'hero-create' : page !== 'home' && nextPage !== 'home' ? 'internal' : 'scene'
        root.dataset.cr11RouteMotion = 'native'
      }
      let transition: ViewTransition
      try {
        transition = document.startViewTransition(() => {
          if (useV11 && routeEpochRef.current !== epoch) return
          flushSync(update)
          scrollTop()
        })
      } catch {
        delete root.dataset.cr11RouteMotion
        delete root.dataset.cr17Morph
        if (useV11) fallback()
        else { update(); window.requestAnimationFrame(() => { scrollTop(); focusDestination() }) }
        return
      }
      routeTransitionRef.current = transition
      // O término pode ocorrer após outra navegação: nunca limpar a transição mais recente.
      const finish = () => {
        if (routeEpochRef.current !== epoch) return
        if (routeTransitionRef.current === transition) routeTransitionRef.current = null
        delete root.dataset.cr11RouteMotion
        delete root.dataset.cr17Morph
        focusDestination()
      }
      // ready pode rejeitar quando uma navegação substitui o snapshot.
      if (useV11) void transition.ready.catch(() => undefined)
      void transition.finished.then(finish, finish)
    } else if (useV11 && !reducedMotion) {
      fallback()
    } else {
      update()
      window.requestAnimationFrame(() => { scrollTop(); focusDestination() })
    }
  }

function startNewSchedule(template: TemplateId | null = null, intent: 'standard' | 'hero-create' = 'standard') {
  const nextSessionId = crypto.randomUUID()
  setSelectedTemplate(template)

  setSessionId(nextSessionId)

  try {
    sessionStorage.setItem(
      'sonoplastia:active-draft-session',
      nextSessionId,
    )
  } catch {
    // A sessão permanece ativa em memória.
  }

  navigate('create', intent)
}

function selectTemplateForNewSchedule(template: TemplateId, nextSessionId?: string) {
  if (nextSessionId) {
    sessionStorage.setItem(`sonoplastia:draft-template:${nextSessionId}`, template)
    sessionStorage.setItem('sonoplastia:active-draft-session', nextSessionId)
    setSessionId(nextSessionId)
  }
  setSelectedTemplate(template)
}

  async function handleRecoverDraft(source: EditableDraftRecord) {
    const { sessionId: nextSessionId, templateId } = await prepareRecoveredDraft(source)
    try {
      sessionStorage.setItem(`sonoplastia:draft-template:${nextSessionId}`, templateId ?? 'free-text')
      sessionStorage.setItem('sonoplastia:active-draft-session', nextSessionId)
    } catch {
      throw new Error('A cópia foi salva, mas não foi possível ativar a sessão. Atualize a lista de rascunhos; os registros foram preservados.')
    }
    setSelectedTemplate(templateId)
    setSessionId(nextSessionId)
    navigate('create')
  }

  async function handleEditHistoricalVersion(version: ScheduleVersionRecord) {
    const { sessionId: nextSessionId, templateId } = await prepareHistoricalDraft(version)

    sessionStorage.setItem(`sonoplastia:draft-template:${nextSessionId}`, templateId ?? 'free-text')
    sessionStorage.setItem('sonoplastia:active-draft-session', nextSessionId)
    setSelectedTemplate(templateId)
    setSessionId(nextSessionId)
    navigate('create')
  }

  const currentPage = pageTitles[page]
  const today = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  }).format(new Date())

  return (
    <div className={page === 'home' && previewV8 ? 'app-shell cr-preview-v8' : useV9 ? `app-shell cr9-layout${useV10 ? ' cr10-layout' : ''}${useV11 ? ' cr11-layout' : ''} cr9-page-${page}` : 'app-shell'}>
      {useV9 && (useV11 ? (
        <SiteNavigationV11 page={page} mode={mode} setMode={setMode} onNavigate={navigate} />
      ) : useV10 ? (
        <SiteNavigationV10
          page={page}
          mode={mode}
          setMode={setMode}
          onNavigate={navigate}
        />
      ) : (
        <SiteNavigationV9
          page={page}
          mode={mode}
          setMode={setMode}
          onNavigate={navigate}
        />
      ))}
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate('home')} title="Ir para o início">
          <img className="brand-mark" src="/cronossom-logo.svg" alt="" />
          <span className="brand-copy">
            <strong>CRONOSSOM</strong>
            <span>GERADOR DE CRONOGRAMAS<br />PARA SONOPLASTIA</span>
          </span>
        </button>

        <div className="sidebar-label">MENU PRINCIPAL</div>
        <nav className="side-nav" aria-label="Navegação principal">
          {navigation.map((item) => (
            <button
              key={item.id}
              className={`nav-item ${page === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
              aria-current={page === item.id ? 'page' : undefined}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {page === item.id && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="privacy-card">
          <span className="privacy-icon"><Icon name="shield" size={18} /></span>
          <strong>Seus dados, no seu dispositivo.</strong>
          <p>O projeto está sendo desenvolvido com foco no armazenamento local.</p>
        </div>

        <div className="sidebar-footer">
          <span className="status-dot" />
          <span>Versão inicial em desenvolvimento</span>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileMenuOpen}
          >
            <Icon name={mobileMenuOpen ? 'x' : 'menu'} />
          </button>
          <button
            className="mobile-brand"
            onClick={() => navigate('home')}
            aria-label="CRONOSSOM — Ir para o início"
          >
            <img src="/cronossom-logo.svg" alt="" />
            <span>CRONOSSOM</span>
          </button>
          <div className="breadcrumb">
            <span>Sonoplastia</span>
            <Icon name="chevron-right" size={15} />
            <strong>{currentPage.title}</strong>
          </div>
          <div className="cr-topbar-actions">
            <label className="cr-theme-control" htmlFor="cronossom-theme">
              Tema
              <select id="cronossom-theme" value={mode} onChange={(event) => setMode(event.target.value as typeof mode)}>
                <option value="system">Automático</option>
                <option value="light">Claro</option>
                <option value="dark">Escuro</option>
              </select>
            </label>
            <div className="topbar-date"><Icon name="calendar" size={16} /> {today}</div>
          </div>
        </header>

        {mobileMenuOpen && (
          <nav className="mobile-menu" aria-label="Menu móvel">
            {navigation.map((item) => (
              <button
                key={item.id}
                className={`nav-item ${page === item.id ? 'active' : ''}`}
                onClick={() => { focusAfterMenuNavigation.current = true; navigate(item.id) }}
              >
                <Icon name={item.icon} size={19} />
                <span>{item.label}</span>
                {page === item.id && <Icon name="chevron-right" size={17} />}
              </button>
            ))}
          </nav>
        )}

        <main key={useV9 ? page : undefined} className={useV9 ? `main-content cr9-page-body${page === 'home' ? ' cr9-page-body--home' : ''}` : 'main-content'}>
          <div className="page-heading">
            <div>
              <div className="eyebrow">{pageKickers[page]}</div>
              <h1 tabIndex={-1}>{currentPage.title}</h1>
              <p>{currentPage.subtitle}</p>
            </div>
            {page !== 'create' && (
              <button className="button button-primary heading-action" onClick={() => startNewSchedule()}>
                <Icon name="plus" size={18} />
                Novo cronograma
              </button>
            )}
          </div>

          {page === 'home' && (
            <>
              {previewV8 && (
                <ExperienceV8
                  onCreate={() => startNewSchedule()}
                  onTemplates={() => navigate('templates')}
                  onSchedules={() => navigate('schedules')}
                  onTrash={() => navigate('trash')}
                  onSettings={() => navigate('settings')}
                  mode={mode}
                  setMode={setMode}
                />
              )}
              {useV9 && (useV11 ? (
                <HomeExperienceV11
                  onCreate={() => startNewSchedule(null, 'hero-create')}
                  onSchedules={() => navigate('schedules')}
                  onTemplates={() => navigate('templates')}
                />
              ) : useV10 ? (
                <HomeExperienceV10
                  onCreate={() => startNewSchedule()}
                  onSchedules={() => navigate('schedules')}
                  onTemplates={() => navigate('templates')}
                />
              ) : (
                <HomeExperienceV9
                  onCreate={() => startNewSchedule()}
                  onSchedules={() => navigate('schedules')}
                  onTemplates={() => navigate('templates')}
                />
              ))}
              <HomePage
                onCreate={() => startNewSchedule()}
                onTemplates={() => navigate('templates')}
                onSchedules={() => navigate('schedules')}
                showHero={!previewV8 && !useV9}
              />
            </>
          )}

{page === 'create' && (
  <CreatePage
    key={`${selectedTemplate ?? 'none'}:${sessionId}`}
    selectedTemplate={selectedTemplate}
    sessionId={sessionId}
    onSelect={selectTemplateForNewSchedule}
    onCreateIndependent={() => startNewSchedule()}
    onRecover={handleRecoverDraft}
  />
)}

{page === 'templates' && (
  <TemplatesPage
    onSelectTemplate={(template) => startNewSchedule(template)}
  />
)}

          {page === 'schedules' && (
  <SchedulesPage
    onCreate={() => startNewSchedule()}
    onEditVersion={handleEditHistoricalVersion}
  />
)}

          {page === 'trash' && <TrashPage />}

          {page === 'settings' && <SettingsPage />}
        </main>

        <footer className="legal-footer">
          <div className="legal-footer-inner">
            <div className="legal-footer-brand">
              <img src="/cronossom-logo.svg" alt="" width="29" height="38" />
              <span><strong>CRONOSSOM</strong><small>SONOPLASTIA</small></span>
            </div>
            {/* Outra aba mantém o editor e as operações de backup em andamento. */}
            <nav aria-label="Documentos legais (abrem em nova aba)">
              <a href="/termos/" target="_blank" rel="noopener noreferrer">Termos de Uso</a>
              <a href="/privacidade/" target="_blank" rel="noopener noreferrer">Política de Privacidade</a>
              <a href="/cookies/" target="_blank" rel="noopener noreferrer">Cookies e armazenamento</a>
            </nav>
            <div className="legal-footer-meta">
              <div className="legal-footer-brand legal-footer-credit"><span><strong>Yan William Veloso da Costa</strong><small>Amarath Pampadash</small></span></div>
              <small className="legal-footer-note">Documentos abrem em nova aba.</small>
            </div>
          </div>
        </footer>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Navegação rápida">
        {navigation.slice(0, 4).map((item) => (
          <button
            key={item.id}
            className={page === item.id ? 'mobile-bottom-item active' : 'mobile-bottom-item'}
            onClick={() => navigate(item.id)}
            aria-current={page === item.id ? 'page' : undefined}
          >
            <Icon name={item.icon} size={20} />
            <span>{item.id === 'create' ? 'Criar' : item.id === 'templates' ? 'Modelos' : item.id === 'schedules' ? 'Cronogramas' : 'Início'}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

type HomeRecentItem = {
  id: string
  name: string
  date: string | null
  updatedAt: string
}

function HomePage({
  onCreate,
  onTemplates,
  onSchedules,
  showHero = true,
}: {
  onCreate: () => void
  onTemplates: () => void
  onSchedules: () => void
  showHero?: boolean
}) {
  const [total, setTotal] = useState(0)
  const [recent, setRecent] = useState<HomeRecentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    let active = true
    let revision = 0

    async function loadHomeData() {
      const current = ++revision
      try {
        const result = await getHomeActivity()
        if (!active || current !== revision) return
        setTotal(result.total)
        setRecent(result.recent.map(({ schedule, latestVersion }) => ({
          id: schedule.id, name: schedule.name, date: latestVersion?.date ?? null, updatedAt: schedule.updatedAt,
        })))
        setLoadError(false)
      } catch {
        if (!active || current !== revision) return
        setLoadError(true)
      } finally {
        if (active && current === revision) setLoading(false)
      }
    }

    const refresh = () => { if (document.visibilityState === 'visible') void loadHomeData() }
    void loadHomeData()
    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  function formatDate(value: string | null) {
    if (!value) return 'Data não informada'

    const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
      ? new Date(`${value}T12:00:00`)
      : new Date(value)

    return Number.isNaN(date.getTime())
      ? value
      : date.toLocaleDateString('pt-BR')
  }

  function formatUpdatedAt(value: string) {
    const date = new Date(value)

    return Number.isNaN(date.getTime())
      ? 'Atualização não informada'
      : `Atualizado em ${date.toLocaleString('pt-BR', {
          dateStyle: 'short',
          timeStyle: 'short',
        })}`
  }

  return (
    <div className="page-stack">
      {showHero && <CinematicHero onCreate={onCreate} onSchedules={onSchedules} />}

      <section className="stats-grid" aria-label="Resumo do espaço de trabalho">
        <article className="stat-card">
          <div className="stat-icon stat-blue">
            <Icon name="archive" size={20} />
          </div>
          <div className="stat-label">Meus cronogramas</div>
          <div className="stat-value">
            {loading ? '…' : loadError ? '—' : total}
          </div>
          <div className="stat-note">
            {loadError ? 'Não foi possível carregar' : 'Cronogramas salvos'}
          </div>
        </article>

        <article className="stat-card">
          <div className="stat-icon stat-violet">
            <Icon name="layers" size={20} />
          </div>
          <div className="stat-label">Modelos oficiais</div>
          <div className="stat-value">2</div>
          <div className="stat-note">Sábado e domingo previstos</div>
        </article>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <div>
            <h2>Comece por aqui</h2>
            <p>Da escolha do modelo à revisão final, cada etapa tem seu lugar.</p>
          </div>
        </div>

        <div className="action-grid">
          <button className="action-card" onClick={onCreate}>
            <span className="action-card-icon"><Icon name="plus" size={21} /></span>
            <span className="action-card-copy">
              <strong>Criar cronograma</strong>
              <span>Escolha o modelo da programação.</span>
            </span>
            <Icon name="chevron-right" size={19} />
          </button>

          <button className="action-card" onClick={onTemplates}>
            <span className="action-card-icon action-icon-light">
              <Icon name="layers" size={21} />
            </span>
            <span className="action-card-copy">
              <strong>Conhecer os modelos</strong>
              <span>Veja as estruturas previstas para uso.</span>
            </span>
            <Icon name="chevron-right" size={19} />
          </button>

          <button className="action-card" onClick={onSchedules}>
            <span className="action-card-icon action-icon-neutral">
              <Icon name="archive" size={21} />
            </span>
            <span className="action-card-copy">
              <strong>Meus cronogramas</strong>
              <span>Acesse o histórico e as versões.</span>
            </span>
            <Icon name="chevron-right" size={19} />
          </button>
        </div>
      </section>

      <section className="section-block recent-section">
        <div className="section-heading">
          <div>
            <h2>Atividade recente</h2>
            <p>Acompanhe as programações recentes e retome o trabalho a partir do histórico.</p>
          </div>
          <button className="text-button" onClick={onSchedules}>
            Abrir histórico <Icon name="arrow-up-right" size={16} />
          </button>
        </div>

        {loading ? (
          <div className="empty-state compact-empty">
            <p>Carregando cronogramas…</p>
          </div>
        ) : loadError ? (
          <div className="empty-state compact-empty" role="alert">
            <strong>Não foi possível carregar os cronogramas</strong>
            <p>Verifique o armazenamento local e recarregue a página.</p>
          </div>
        ) : recent.length === 0 ? (
          <div className="empty-state compact-empty">
            <span className="empty-icon">
              <Icon name="file" size={24} />
            </span>
            <div>
              <strong>Nenhum cronograma para mostrar</strong>
              <p>Os cronogramas salvos aparecerão aqui.</p>
            </div>
          </div>
        ) : (
          <div className="action-grid">
            {recent.map((item) => (
              <button
                className="action-card"
                key={item.id}
                onClick={onSchedules}
              >
                <span className="action-card-icon action-icon-neutral">
                  <Icon name="calendar" size={21} />
                </span>
                <span className="action-card-copy">
                  <strong>{item.name}</strong>
                  <span>
                    {formatDate(item.date)}
                  </span>
                  <span>{formatUpdatedAt(item.updatedAt)}</span>
                </span>
                <Icon name="chevron-right" size={19} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function CreatePage({
  selectedTemplate,
  sessionId,
  onSelect,
  onCreateIndependent,
  onRecover,
}: {
  selectedTemplate: TemplateId | null
  sessionId: string
  onSelect: (template: TemplateId, nextSessionId?: string) => void
  onCreateIndependent: () => void
  onRecover: (source: EditableDraftRecord) => Promise<void>
}) {

  const [date, setDate] = useState(() => {
    const now = new Date()
    const year = now.getFullYear()
    const month = String(now.getMonth() + 1).padStart(2, '0')
    const day = String(now.getDate()).padStart(2, '0')
    return `${year}-${month}-${day}`
  })
    const [values, setValues] = useState<Record<string, BlockValues>>({})
  const [removedBlockIds, setRemovedBlockIds] = useState<string[]>([])
  const [freeTextBlocks, setFreeTextBlocks] = useState<string[]>([])
  const [freeText, setFreeText] = useState('')
  const [activeMode, setActiveMode] = useState<'visual' | 'free-text'>(
    selectedTemplate ? 'visual' : 'free-text',
  )
  const [copyMessage, setCopyMessage] = useState('')
  const [dateError, setDateError] = useState('')
  const [templateError, setTemplateError] = useState('')
  const [conversion, setConversion] = useState<ConversionResult | null>(null)
  const [choices, setChoices] = useState<Record<string, ConflictChoice>>({})
  const [saveReviewOpen, setSaveReviewOpen] = useState(false)
  const [reviewBusy, setReviewBusy] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [fragmentOperation, setFragmentOperation] = useState<OperationRequest | null>(null)

  const autosave = useDraftAutosave({
    templateId: selectedTemplate,
    sessionId,
    date,
    values,
    removedBlockIds,
    freeTextBlocks,
    freeText,
    activeMode,
    onRestore: (draft) => {
      setDate(draft.date)
      setValues(draft.values as Record<string, BlockValues>)
      setRemovedBlockIds(draft.removedBlockIds)
      setFreeTextBlocks(draft.freeTextBlocks)
      setFreeText(draft.freeText)
      setActiveMode(draft.activeMode)
      setCopyMessage('')
      setDateError('')
    },
  })

  const template = autosave.templateSnapshot
  const omittedBlocks = expandRemovedBlockIds(template?.blocks ?? [], removedBlockIds)
  const [customModels, setCustomModels] = useState<TemplateDefinition[]>([])
  const [customModelsError, setCustomModelsError] = useState('')
  useEffect(() => {
    let cancelled = false
    getCustomTemplates().then(records => {
      if (cancelled) return
      const valid: TemplateDefinition[] = []
      let unavailable = 0
      for (const record of records) {
        try { valid.push(readCustomTemplateDefinition(record)) } catch { unavailable++ }
      }
      setCustomModels(valid)
      if (unavailable) setCustomModelsError('Alguns modelos legados não possuem uma definição utilizável. Os registros foram preservados.')
    }).catch(() => { if (!cancelled) setCustomModelsError('Não foi possível listar os modelos personalizados.') })
    return () => { cancelled = true }
  }, [])

  async function selectTemplate(id: TemplateId) {
    if (autosave.versioning || autosave.status === 'loading') return
    setTemplateError('')
    if (id === selectedTemplate) { setActiveMode('visual'); return }

    if (!selectedTemplate) {
      const nextSessionId = await autosave.prepareInitialTemplate(id)
      if (!nextSessionId) return
      try {
        onSelect(id, nextSessionId)
      } catch (error) {
        setTemplateError(error instanceof Error
          ? `Não foi possível ativar o modelo: ${error.message}`
          : 'Não foi possível ativar o modelo. O rascunho original foi preservado.')
      }
      return
    }

    onSelect(id)
    setActiveMode('visual')
    setCopyMessage('')
  }

  function updateBlock(id: string, value: BlockValues) {
    setValues((previous) => ({ ...previous, [id]: value }))
    setCopyMessage('')
  }

  function toggleRemoved(block: OfficialBlock) {
    if (!block.removableInCopy) return
    setRemovedBlockIds((previous) =>
      previous.includes(block.id)
        ? previous.filter((id) => id !== block.id)
        : [...previous, block.id],
    )
  }

    let preview = ''
  let previewError = ''

  if (activeMode === 'free-text') {
    preview = freeText
    try { formatWhatsAppSchedule({ template: { id: 'free-text', name: 'Texto livre', blocks: [] }, date }) } catch { previewError = 'Informe uma data válida para salvar a versão.' }
  } else if (template && date) {
    try {
      preview = formatWhatsAppSchedule({
        template,
        date,
        values,
        removedBlockIds,
        freeTextBlocks,
      })
    } catch (error) {
      previewError = error instanceof Error
        ? error.message
        : 'Não foi possível gerar a prévia.'
    }
  } else if (activeMode === 'visual' && !template) {
    previewError = 'Selecione um modelo disponível para usar o editor visual.'
  } else if (activeMode === 'visual' && !date) {
    previewError = 'Informe a data da programação.'
  }

  const conversionPlan = conversion && template ? planConversion(conversion, template, values, removedBlockIds, freeTextBlocks, choices) : null
  const conversionDate = conversion?.date ?? date
  let conversionPreview = ''
  if (conversionPlan && conversion?.status !== 'none' && template) {
    try { conversionPreview = formatWhatsAppSchedule({ template, date: conversionDate, values: conversionPlan.values, removedBlockIds, freeTextBlocks: conversionPlan.freeTextBlocks }) } catch { /* não confirmar data inválida */ }
  }
  const issues = activeMode === 'visual' && template ? reviewSchedule(template, values, removedBlockIds) : []
  function openConversion() {
    if (!template || !freeText.trim() || autosave.versioning) return
    setReviewError(''); setChoices({}); setConversion(recognizeText(freeText, template))
  }
  async function confirmConversion() {
    if (!conversion || conversion.status === 'none' || !conversionPlan || conversionPlan.unresolved || !conversionPreview || reviewBusy || autosave.versioning || activeMode !== 'free-text' || freeText !== conversion.source) return
    setReviewBusy(true); setReviewError('')
    try {
      const saved = await autosave.saveNewVersion({ date: conversionDate, values: conversionPlan.values, freeTextBlocks: conversionPlan.freeTextBlocks })
      if (!saved) { setReviewError('A gravação necessária não foi concluída. A conversão não foi aplicada; o texto livre foi mantido. Confira o histórico antes de tentar novamente.'); return }
      setDate(conversionDate)
      setValues(conversionPlan.values)
      setFreeTextBlocks(conversionPlan.freeTextBlocks)
      setActiveMode('visual')
      setConversion(null)
      setCopyMessage('Original preservado no histórico. Revise o rascunho visual antes de salvar sua versão.')
    } finally { setReviewBusy(false) }
  }
  async function confirmVersion() {
    if (reviewBusy || autosave.versioning || previewError || issues.some(issue => issue.severity === 'error') || !preview.trim()) return
    setReviewBusy(true); setReviewError('')
    try {
      if (await autosave.saveNewVersion()) setSaveReviewOpen(false)
      else setReviewError('Não foi possível confirmar a gravação. O rascunho foi mantido.')
    } finally { setReviewBusy(false) }
  }

  async function copySchedule() {
    if (!preview || (activeMode === 'visual' && previewError)) {
      setCopyMessage('Corrija a data antes de copiar.')
      return
    }

    try {
      await navigator.clipboard.writeText(preview)
      setCopyMessage('Cronograma copiado. Você já pode colar no WhatsApp.')
    } catch {
      setCopyMessage('Não foi possível copiar automaticamente. Selecione e copie o texto da prévia.')
    }
  }

  function exportEmergencyDraft() {
    // Arquivo local de recuperação do conteúdo em memória; não é o formato de backup/importação.
    try {
      const data = {
        format: 'cronossom-rascunho-emergencia', formatVersion: 1,
        exportedAt: new Date().toISOString(), date, activeMode,
        templateId: selectedTemplate, templateSnapshot: template,
        values, removedBlockIds, freeTextBlocks, freeText, preview,
      }
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'cronossom-rascunho-emergencia.json'
      try {
        document.body.append(link)
        link.click()
        setCopyMessage('Exportação de emergência solicitada. Confira o arquivo na pasta de downloads; não é um backup importável.')
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      }
    } catch {
      setCopyMessage('Não foi possível exportar o rascunho. Copie a prévia e preserve o texto antes de recarregar.')
    }
  }

  function renderBlock(block: OfficialBlock) {
    const fields = blockFields(block)
    const fieldLabel = (id: string, fallback: string) => fields.find(field => field.id === id)?.label ?? fallback
    const fieldPlaceholder = (id: string, fallback: string) => fields.find(field => field.id === id)?.placeholder ?? fallback
    const isVideoLink = fields.find(field => field.id === 'value')?.inputType === 'url' || (Boolean(template && getOfficialTemplate(template.id)) && [
      'world-mission-report', 'prove-and-see', 'last-year-prove-and-see',
    ].includes(block.id))
    const current = values[block.id]
    const fieldClass = 'editor-field'
    const textValue =
      typeof current === 'string'
        ? current
        : (current as { value?: string } | undefined)?.value ??
          block.fields?.[0]?.defaultValue ??
          ''

    const videoUrlIssue = isVideoLink ? validateVideoUrl(textValue) : null


    const hymnValue = (current ?? {}) as HymnValues
    const musicValue = (current ?? {}) as MusicMessageValues
    const items =
      current && typeof current === 'object' && 'items' in current && Array.isArray(current.items)
        ? current.items
        : []

    if (omittedBlocks.has(block.id)) {
      return (
        <section className="editor-block editor-block-removed" key={block.id}>
          <div>
            <strong>{block.title}</strong>
            <p>Este bloco será omitido desta cópia.</p>
          </div>
          {removedBlockIds.includes(block.id) && block.removableInCopy ? (
            <button className="button button-outline editor-small-button" onClick={() => toggleRemoved(block)}>Restaurar</button>
          ) : <p>Restaure o bloco associado para recuperar este conteúdo.</p>}
        </section>
      )
    }

    return (
      <section className="editor-block" key={block.id}>
        <div className="editor-block-heading">
          <div>
            <h3>{block.title}</h3>
            <span className="editor-kind">
              {block.kind === 'fixed' ? 'Conteúdo fixo' :
                block.kind === 'text' ? 'Texto' :
                  block.kind === 'hymn' ? 'Hino' :
                    block.kind === 'hymn-group' ? 'Grupo de hinos' :
                      block.kind === 'music-message' ? 'Mensagem musical' : 'Anúncios'}
            </span>
          </div>
          {block.removableInCopy && (
            <button className="text-button" onClick={() => toggleRemoved(block)}>
              Remover desta cópia
            </button>
          )}
        </div>

        {block.kind === 'fixed' && (
          <div className="editor-fixed-value">
            {block.protectedValues?.[0] ?? 'Bloco estrutural protegido'}
            <span>Conteúdo não editável</span>
          </div>
        )}

        {block.kind === 'text' && (
          <>
            <label className={fieldClass}>
              <span>{isVideoLink && template && getOfficialTemplate(template.id) ? "Link do vídeo" : fieldLabel('value', block.title)}</span>
              <input
                type={isVideoLink ? 'url' : 'text'}
                value={textValue}
                onChange={(event) => updateBlock(block.id, { value: event.target.value })}
                placeholder={fieldPlaceholder('value', isVideoLink ? 'https://...' : 'Digite o conteúdo')}
              />
            </label>
            {videoUrlIssue && (
              <p className="editor-error" role="status">
                {videoUrlIssue === 'empty'
                  ? 'Informe o link do vídeo antes de compartilhar o cronograma.'
                  : 'Endereço inválido. Use um link completo começando com https:// ou http://.'}
              </p>
            )}
          </>
        )}

        {block.kind === 'hymn' && (
          <div className="editor-field-grid">
            <label className={fieldClass}>
              <span>{fieldLabel('name', 'Nome do hino/música')}</span>
              <input
                value={hymnValue.name ?? ''}
                onChange={(event) => updateBlock(block.id, { ...hymnValue, name: event.target.value })}
                placeholder={fieldPlaceholder('name', 'Nome do hino')}
              />
            </label>
            <label className={fieldClass}>
              <span>{fieldLabel('number', 'Nº no NHA / coletânea')}</span>
              <input
                value={hymnValue.number ?? ''}
                onChange={(event) => updateBlock(block.id, { ...hymnValue, number: event.target.value })}
                placeholder={fieldPlaceholder('number', 'Número ou coletânea')}
              />
            </label>
          </div>
        )}

        {block.kind === 'hymn-group' && (
          <div className="editor-repeat-list">
            {(items as HymnValues[]).map((item, index) => (
              <div className="editor-repeat-item" key={`${block.id}-${index}`}>
                <div className="editor-field-grid">
                  <label className={fieldClass}>
                    <span>{block.formatting?.itemLabel ?? 'Hino'} {index + 1} — {fieldLabel('name', 'nome')}</span>
                    <input
                      value={item.name ?? ''}
                      onChange={(event) => {
                        const next = [...(items as HymnValues[])]
                        next[index] = { ...item, name: event.target.value }
                        updateBlock(block.id, { items: next })
                      }}
                      placeholder={fieldPlaceholder('name', 'Nome do hino')}
                    />
                  </label>
                  <label className={fieldClass}>
                    <span>{fieldLabel('number', 'Número / coletânea')}</span>
                    <input
                      value={item.number ?? ''}
                      onChange={(event) => {
                        const next = [...(items as HymnValues[])]
                        next[index] = { ...item, number: event.target.value }
                        updateBlock(block.id, { items: next })
                      }}
                      placeholder={fieldPlaceholder('number', 'Número ou coletânea')}
                    />
                  </label>
                </div>
                <button
                  className="text-button editor-remove-item"
                  onClick={() => updateBlock(block.id, { items: (items as HymnValues[]).filter((_, itemIndex) => itemIndex !== index) })}
                >
                  Remover hino
                </button>
              </div>
            ))}
            {(items as HymnValues[]).length < (block.maxItems ?? 3) && (
              <button
                className="button button-outline editor-add-button"
                onClick={() => updateBlock(block.id, { items: [...(items as HymnValues[]), { name: '', number: '' }] })}
              >
                + Adicionar hino ({(items as HymnValues[]).length}/{block.maxItems ?? 3})
              </button>
            )}
          </div>
        )}

        {block.kind === 'music-message' && (
          <div className="editor-field-grid">
            <label className={fieldClass}>
              <span>{fieldLabel('song', 'Nome da música')}</span>
              <input
                value={musicValue.song ?? ''}
                onChange={(event) => updateBlock(block.id, { ...musicValue, song: event.target.value })}
                placeholder={fieldPlaceholder('song', 'Nome da música')}
              />
            </label>
            <label className={fieldClass}>
              <span>{fieldLabel('responsible', 'Responsável')}</span>
              <input
                value={musicValue.responsible ?? ''}
                onChange={(event) => updateBlock(block.id, { ...musicValue, responsible: event.target.value })}
                placeholder={fieldPlaceholder('responsible', 'Responsável')}
              />
            </label>
            <label className={`${fieldClass} editor-field-full`}>
              <span>{fieldLabel('link', 'Link da música')}</span>
              <input
                type="url"
                value={musicValue.link ?? ''}
                onChange={(event) => updateBlock(block.id, { ...musicValue, link: event.target.value })}
                placeholder={fieldPlaceholder('link', 'https://...')}
              />
            </label>
          </div>
        )}

        {block.kind === 'announcements' && (
          <div className="editor-repeat-list">
            {(items as AnnouncementValues[]).map((item, index) => (
              <div className="editor-announcement-row" key={`${block.id}-${index}`}>
                <label className={fieldClass}>
                  <span>{fieldLabel('name', 'Anúncio')} {index + 1}</span>
                  <input
                    value={item.name ?? ''}
                    onChange={(event) => {
                      const next = [...(items as AnnouncementValues[])]
                      next[index] = { ...item, name: event.target.value }
                      updateBlock(block.id, { items: next })
                    }}
                    placeholder={fieldPlaceholder('name', 'Nome do anúncio')}
                  />
                </label>
                <label className={fieldClass}>
                  <span>{fieldLabel('type', 'Tipo')}</span>
                  <select
                    value={item.type ?? 'Indefinido'}
                    onChange={(event) => {
                      const next = [...(items as AnnouncementValues[])]
                      next[index] = { ...item, type: event.target.value }
                      updateBlock(block.id, { items: next })
                    }}
                  >
                    <option>Indefinido</option>
                    <option>Imagem</option>
                    <option>Vídeo</option>
                    <option>Áudio</option>
                  </select>
                </label>
                <button
                  className="text-button editor-remove-item"
                  onClick={() => updateBlock(block.id, { items: (items as AnnouncementValues[]).filter((_, itemIndex) => itemIndex !== index) })}
                >
                  Remover
                </button>
              </div>
            ))}
            {(items as AnnouncementValues[]).length < (block.maxItems ?? 10) && (
              <button
                className="button button-outline editor-add-button"
                onClick={() => updateBlock(block.id, { items: [...(items as AnnouncementValues[]), { name: '', type: 'Indefinido' }] })}
              >
                + Adicionar anúncio ({(items as AnnouncementValues[]).length}/{block.maxItems ?? 10})
              </button>
            )}
          </div>
        )}
      </section>
    )
  }

  return (
    <div className="page-stack">
      <section className="intro-panel">
        <div className="intro-icon"><Icon name="calendar" size={23} /></div>
        <div>
          <h2>Monte seu cronograma</h2>
          <p>Selecione um modelo oficial ou personalizado, preencha os campos e revise a versão formatada para WhatsApp.</p>
        </div>
      </section>

      <section className="editor-panel">
        <div className="editor-panel-heading">
          <div>
            <h2>Modo de edição</h2>
            <p>Escolha como deseja montar o cronograma.</p>
          </div>
        </div>

        <div className="preview-actions">
          <button
            className={`button ${activeMode === 'visual' ? 'button-primary' : 'button-outline'}`}
            onClick={() => setActiveMode('visual')}
            disabled={autosave.versioning || autosave.status === 'loading'}
            aria-pressed={activeMode === 'visual'}
          >
            Editor visual
          </button>

          <button
            className={`button ${activeMode === 'free-text' ? 'button-primary' : 'button-outline'}`}
            onClick={() => setActiveMode('free-text')}
            disabled={autosave.versioning || autosave.status === 'loading'}
            aria-pressed={activeMode === 'free-text'}
          >
            Texto livre
          </button>
        </div>
        <div className="editor-independent-action">
          <p>Alternar entre editor visual e texto livre mantém o cronograma atual. Para criar outro registro, mesmo com a mesma data, use a opção abaixo.</p>
          <button type="button" className="button button-outline editor-independent-button"
            disabled={autosave.status !== 'saved' || autosave.versioning || reviewBusy}
            onClick={onCreateIndependent}>
            <Icon name="plus" size={18} /> Novo cronograma independente
          </button>
          <p className="editor-disclaimer">A nova sessão começa vazia. Versões salvas aparecem no histórico; rascunhos persistidos podem ser recuperados abaixo como cópias independentes.</p>
          {autosave.status !== 'saved' && <p className="editor-disclaimer">Aguarde a confirmação do autosave. Se houver falha, exporte o rascunho de emergência antes de sair.</p>}
        </div>
        {templateError && <p className="editor-error" role="alert">{templateError}</p>}
      </section>
      <DraftRecovery currentDraftId={`${sessionId}:${selectedTemplate ?? 'free-text'}`}
        disabled={autosave.status !== 'saved' || autosave.versioning || reviewBusy || !!conversion || saveReviewOpen || !!fragmentOperation}
        onRecover={onRecover} />
      {activeMode === 'visual' && (
        <>
          <div className="section-heading template-heading">
            <div>
              <h2>Modelos oficiais</h2>
              <p>Selecione a estrutura que corresponde à programação.</p>
            </div>
            <span className="subtle-count">2 estruturas</span>
          </div>

          <div className="template-grid">
            <TemplateCard
              id="saturday"
              selected={selectedTemplate === 'saturday'}
              title="Culto de sábado"
              description="Estrutura prevista para Escola Sabatina e culto divino."
              schedule="Escola Sabatina + Culto"
              blocks={22}
              disabled={autosave.versioning || autosave.status === 'loading'}
              onSelect={(id) => void selectTemplate(id)}
            />
            <TemplateCard
              id="sunday"
              selected={selectedTemplate === 'sunday'}
              title="Culto de domingo"
              description="Estrutura prevista para a programação de domingo."
              schedule="Culto"
              blocks={13}
              disabled={autosave.versioning || autosave.status === 'loading'}
              onSelect={(id) => void selectTemplate(id)}
            />
          </div>

          {customModelsError && <p role="status">{customModelsError}</p>}
          {customModels.length > 0 && <>
            <h2>Modelos personalizados</h2>
            <div className="template-grid">{customModels.map(model => (
              <TemplateCard key={model.id} id={model.id} selected={selectedTemplate === model.id}
                title={model.name} description={model.description} schedule="Personalizado" blocks={model.blocks.length}
                disabled={autosave.versioning || autosave.status === 'loading'} onSelect={id => void selectTemplate(id)} />
            ))}</div>
          </>}
          {template ? (
            <>
              <section className="editor-panel">
                <div className="editor-panel-heading">
                  <div>
                    <span className="template-badge">EDITOR DE CRONOGRAMA</span>
                    <h2>{template.name}</h2>
                    <p>{template.description}</p>
                  </div>
                  <span className="editor-kind">Definição preservada neste rascunho</span>
                </div>

                <label className="editor-field editor-date-field">
                  <span>Data da programação</span>
                  <input
                    type="date"
                    value={date}
                    onChange={(event) => {
                      setDate(event.target.value)
                      setDateError('')
                      setCopyMessage('')
                    }}
                    required
                  />
                </label>

                {dateError && <p className="editor-error">{dateError}</p>}
              </section>

              <section className="editor-block-list" aria-label="Blocos do cronograma">
                {template.blocks.map(renderBlock)}
              </section>
              <section className="editor-panel">
                <h3>Blocos de texto livre</h3>
                <p>Trechos literais aparecem após os blocos do modelo e são preservados no histórico.</p>
                {freeTextBlocks.map((fragment, index) => <div className="editor-review-fragment" key={index}>
                  <label className="editor-field"><span>Trecho {index + 1}</span><textarea rows={4} value={fragment} onChange={event => setFreeTextBlocks(previous => previous.map((item,i) => i === index ? event.target.value : item))} /></label>
                  <button type="button" className="text-button" onClick={() => setFragmentOperation({
                    title: 'Remover trecho literal?',
                    description: `Remover o trecho ${index + 1} deste rascunho? As versões já salvas não serão alteradas.`,
                    confirmLabel: 'Remover trecho', destructive: true,
                    onConfirm: async () => { setFreeTextBlocks(previous => previous.filter((_, i) => i !== index)) },
                  })}>Remover trecho</button>
                </div>)}
                <button type="button" className="button button-outline" onClick={() => setFreeTextBlocks(previous => [...previous, ''])}>+ Adicionar trecho literal</button>
              </section>
            </>
          ) : (
            <div className="implementation-notice">
              <span className="notice-icon"><Icon name="clock" size={19} /></span>
              <div>
                <strong>Escolha um modelo para começar</strong>
                <p>Após selecionar um modelo, os campos necessários aparecerão aqui, na ordem prevista.</p>
              </div>
            </div>
          )}
        </>
      )}

      {activeMode === 'free-text' && (
        <section className="editor-panel">
          <div className="editor-panel-heading">
            <div>
              <span className="template-badge">EDITOR DE TEXTO LIVRE</span>
              <h2>Seu cronograma</h2>
              <p>Digite ou cole o conteúdo. A formatação e as quebras de linha serão preservadas.</p>
            </div>
          </div>

          <label className="editor-field editor-date-field"><span>Data da programação</span><input type="date" value={date} disabled={autosave.versioning || autosave.status === 'loading'} onChange={event => setDate(event.target.value)} /></label>
          <label className="editor-field">
            <span>Conteúdo do cronograma</span>
            <textarea
              value={freeText}
              disabled={autosave.versioning || autosave.status === 'loading'}
              onChange={(event) => {
                setFreeText(event.target.value)
                setCopyMessage('')
              }}
              rows={16}
              placeholder="Digite ou cole aqui o cronograma..."
              spellCheck={false}
            />
          </label>
          <div className="preview-actions">
            {template ? <button type="button" className="button button-outline" disabled={!freeText.trim() || autosave.versioning || autosave.status === 'loading'} onClick={openConversion}>Revisar conversão para {template.name}</button> : <button type="button" className="button button-outline" disabled={autosave.versioning || autosave.status === 'loading'} onClick={() => setActiveMode('visual')}>Selecionar modelo para conversão</button>}
          </div>
          {!template && <p>Escolha um modelo no editor visual e volte ao texto livre para reconhecer os campos. Seu texto será preservado.</p>}
        </section>
      )}

      {fragmentOperation && <OperationDialog request={fragmentOperation} onClose={() => setFragmentOperation(null)} />}
      {conversion && conversionPlan && <ConversionReview result={conversion} plan={conversionPlan} choices={choices} onChoice={(id, choice) => setChoices(previous => ({ ...previous, [id]: choice }))} date={conversionDate} preview={conversionPreview} busy={reviewBusy || autosave.versioning} error={reviewError ? `${reviewError} ${autosave.versionMessage}` : ''} onCancel={() => setConversion(null)} onConfirm={() => void confirmConversion()} />}
      {saveReviewOpen && <VersionReview preview={preview} date={date} issues={issues} busy={reviewBusy || autosave.versioning} error={reviewError ? `${reviewError} ${autosave.versionMessage}` : ''} onCancel={() => setSaveReviewOpen(false)} onConfirm={() => void confirmVersion()} />}
      <section className="preview-panel">
        <div className="editor-panel-heading">
          <div>
            <span className="template-badge">PRÉVIA</span>
            <h2>Texto para WhatsApp</h2>
            <p>A prévia acompanha as alterações feitas no editor ativo.</p>
          </div>

          <div className="preview-actions">
            <button
              className="button button-outline button-copy-whatsapp"
              onClick={() => void copySchedule()}
              disabled={!preview.trim() || Boolean(activeMode === 'visual' && previewError)}
            >
              Copiar para WhatsApp
            </button>

            <button
              className="button button-outline version-save-button"
              onClick={() => { setReviewError(''); setSaveReviewOpen(true) }}
              disabled={
                autosave.status === 'loading' ||
                autosave.status === 'saving' ||
                autosave.versioning ||
                !preview.trim() ||
                Boolean(previewError)
              }
            >
              Salvar nova versão
            </button>
          </div>
        </div>

        {activeMode === 'free-text' && previewError && <p className="editor-error">{previewError}</p>}
        {activeMode === 'visual' && previewError ? (
          <p className="editor-error">{previewError}</p>
        ) : (
          <pre className="whatsapp-preview">{preview || 'A prévia aparecerá aqui.'}</pre>
        )}

        {copyMessage && (
          <p className="editor-feedback" role="status">{copyMessage}</p>
        )}

        <p className="editor-disclaimer">
          {autosave.status === 'loading' && 'Verificando rascunhos salvos…'}
          {autosave.status === 'waiting' && 'As alterações serão salvas automaticamente.'}
          {autosave.status === 'saving' && 'Salvando rascunho…'}
          {autosave.status === 'saved' && 'Rascunho salvo neste dispositivo.'}
          {autosave.status === 'error' &&
            'Não foi possível salvar. Suas alterações podem não estar persistidas; exporte o conteúdo em memória antes de recarregar ou sair.'}
        </p>
        <div className="preview-actions">
          <button type="button" className="button button-outline" disabled={autosave.status === 'loading' || autosave.versioning} onClick={exportEmergencyDraft}>
            Exportar rascunho de emergência
          </button>
        </div>
        <p className="editor-disclaimer">O arquivo JSON contém os dois modos disponíveis em memória e a definição carregada. Não é um backup completo nem criptografado; guarde-o com cuidado.</p>

        {autosave.versionMessage && (
          <p className="editor-feedback" role="status">
            {autosave.versionMessage}
          </p>
        )}
      </section>
    </div>  )
}

function TemplateCard({
  id,
  selected,
  title,
  description,
  schedule,
  blocks,
  onSelect,
  disabled = false,
}: {
  id: TemplateId
  selected: boolean
  title: string
  description: string
  schedule: string
  blocks: number
  disabled?: boolean
  onSelect: (template: TemplateId) => void
}) {
  return (
    <article className={`template-card ${selected ? 'selected' : ''}`}>
      <div className={`template-visual ${getOfficialTemplate(id) ? id : 'sunday'}`}>
        <div className="mini-paper">
          <div className="mini-paper-head"><span /><span /></div>
          {Array.from({ length: id === 'saturday' ? 5 : 4 }, (_, index) => (
            <div className="mini-paper-row" key={index}>
              <span className="mini-paper-bullet" />
              <span className={`mini-paper-line line-${index + 1}`} />
            </div>
          ))}
          <div className="mini-paper-footer" />
        </div>
        <span className="template-type"><Icon name={id === 'saturday' ? 'sun' : 'music'} size={14} /> {schedule}</span>
        {selected && <span className="selected-mark"><Icon name="check" size={17} /></span>}
      </div>
      <div className="template-card-body">
        <div className="template-card-topline">
          <span className="template-badge">{getOfficialTemplate(id) ? 'MODELO OFICIAL' : 'PERSONALIZADO'}</span>
          {selected && <span className="selected-label">Selecionado</span>}
        </div>
        <h3>{title}</h3>
        <p>{description}</p>
        <div className="template-meta"><Icon name="file" size={15} /> {blocks} blocos previstos</div>
        <button
          className={selected ? 'button button-selected' : 'button button-outline'}
          onClick={() => onSelect(id)}
          disabled={disabled}
          aria-pressed={selected}
        >
          {selected ? <><Icon name="check" size={17} /> Modelo selecionado</> : <>Selecionar modelo <Icon name="chevron-right" size={17} /></>}
        </button>
      </div>
    </article>
  )
}


function SettingsPage() {
  const [exporting, setExporting] = useState(false)
  const [exportSuccess, setExportSuccess] = useState('')
  const [exportError, setExportError] = useState('')
  const exportInProgress = useRef(false)
  const encryptedInProgress = useRef(false)
  const [encryptedPassword, setEncryptedPassword] = useState('')
  const [encryptedConfirmation, setEncryptedConfirmation] = useState('')
  const [encrypting, setEncrypting] = useState(false)
  const [encryptedSuccess, setEncryptedSuccess] = useState('')
  const [encryptedError, setEncryptedError] = useState('')

  async function handleExportBackup() {
    if (exportInProgress.current || encryptedInProgress.current) return
    exportInProgress.current = true
    setExporting(true)
    setExportSuccess('')
    setExportError('')
    try {
      const backup = await createBackupDocument()
      const contents = JSON.stringify(backup, null, 2) + '\n'
      const blob = new Blob([contents], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `cronossom-backup-${backup.exportedAt.replace(/[:.]/g, '-')}.json`
      document.body.appendChild(link)
      try {
        link.click()
        setExportSuccess('Download solicitado. Verifique se o arquivo foi salvo e guarde-o em local seguro.')
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      }
    } catch (error) {
      setExportError(error instanceof Error
        ? `Não foi possível preparar o backup: ${error.message}`
        : 'Não foi possível preparar o backup. Seus dados locais foram preservados.')
    } finally {
      exportInProgress.current = false
      setExporting(false)
    }
  }

  async function handleEncryptedExport() {
    if (encryptedInProgress.current || exportInProgress.current) return
    encryptedInProgress.current = true
    setEncrypting(true)
    setEncryptedSuccess('')
    setEncryptedError('')
    try {
      if (encryptedPassword.length < 12 || encryptedPassword.length > 1024 || encryptedPassword !== encryptedConfirmation) {
        throw new Error('Use uma senha de 12 a 1.024 caracteres e repita-a exatamente.')
      }
      const { filename, contents } = await createEncryptedBackupDownload(encryptedPassword)
      const blob = new Blob([contents], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      document.body.appendChild(link)
      try {
        link.click()
        setEncryptedSuccess('Download criptografado solicitado. Confira o arquivo e guarde a senha: sem ela, não será possível recuperar os dados.')
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      }
    } catch (cause) {
      setEncryptedError(cause instanceof Error
        ? `Não foi possível exportar o backup criptografado: ${cause.message}`
        : 'Não foi possível exportar o backup criptografado. Os dados locais não foram alterados.')
    } finally {
      // O segredo permanece apenas no estado transitório enquanto a ação está em curso.
      setEncryptedPassword('')
      setEncryptedConfirmation('')
      encryptedInProgress.current = false
      setEncrypting(false)
    }
  }

  return (
    <div className="page-stack">
      <section className="settings-card">
        <div className="settings-card-icon"><Icon name="shield" size={21} /></div>
        <div className="settings-card-content">
          <h2>Privacidade e armazenamento</h2>
          <p>Os cronogramas ficam armazenados no próprio navegador, sem exigir uma conta.</p>
          <div className="setting-status"><span className="status-dot" /> Armazenamento local</div>
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-icon"><Icon name="download" size={21} /></div>
        <div className="settings-card-content">
          <h2>Exportação e backup</h2>
          <p>Exporte cronogramas ativos e excluídos, versões, modelos personalizados e rascunhos em um arquivo JSON completo.</p>
          <p><strong>Atenção:</strong> este arquivo não é criptografado. Pode conter nomes, textos e links pessoais; guarde-o em local privado. A importação JSON exige revisão de conflitos e confirmação explícita no painel abaixo. Backups criptografados podem ser analisados e importados com a senha original pelo painel abaixo.</p>
          <button type="button" className="button button-primary" disabled={exporting || encrypting} onClick={() => void handleExportBackup()}>
            {exporting ? 'Preparando backup…' : 'Exportar backup JSON'}
          </button>
          {exportSuccess && <p role="status" className="editor-feedback">{exportSuccess}</p>}
          {exportError && <p role="alert" className="editor-error">{exportError}</p>}
          <BackupAnalysisPanel />
        </div>
      </section>

      <section className="settings-card">
        <div className="settings-card-icon"><Icon name="lock" size={21} /></div>
        <div className="settings-card-content">
          <h2>Proteção dos backups</h2>
          <p>O backup criptografado protege o arquivo exportado com uma senha. Sem ela, não será possível restaurá-lo. A importação está disponível no painel de análise de backup. A proteção não se estende ao armazenamento local do navegador.</p>
          <div className="setting-status"><span className="status-dot status-dot-muted" /> Backup protegido por senha</div>
          <label htmlFor="backup-encrypted-password">Senha do backup criptografado</label>
          <input id="backup-encrypted-password" type="password" autoComplete="new-password" minLength={12} maxLength={1024} value={encryptedPassword} disabled={encrypting || exporting} onChange={event => setEncryptedPassword(event.target.value)} />
          <label htmlFor="backup-encrypted-confirm">Confirmar senha do backup criptografado</label>
          <input id="backup-encrypted-confirm" type="password" autoComplete="new-password" minLength={12} maxLength={1024} value={encryptedConfirmation} disabled={encrypting || exporting} onChange={event => setEncryptedConfirmation(event.target.value)} />
          <p>Use de 12 a 1.024 caracteres e repita exatamente a senha. Ela não será guardada pelo aplicativo. Confirme que o download foi salvo em local privado.</p>
          <button type="button" className="button button-primary" disabled={encrypting || exporting || encryptedPassword.length < 12 || encryptedPassword.length > 1024 || encryptedPassword !== encryptedConfirmation} onClick={() => void handleEncryptedExport()}>
            {encrypting ? 'Criptografando backup…' : 'Exportar backup criptografado'}
          </button>
          {encryptedSuccess && <p role="status" className="editor-feedback">{encryptedSuccess}</p>}
          {encryptedError && <p role="alert" className="editor-error">{encryptedError}</p>}
        </div>
      </section>

      <div className="settings-footnote">
        <Icon name="shield" size={16} />
        <span>O armazenamento local do navegador não equivale a um backup. Dados podem ser perdidos se o armazenamento for apagado ou o dispositivo for perdido.</span>
      </div>
    </div>
  )
}
export default App
