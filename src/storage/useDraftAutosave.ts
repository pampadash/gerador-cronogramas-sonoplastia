import { useCallback, useEffect, useRef, useState } from 'react'

import type {
  ScheduleContent,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../backup/backupSchema.ts'
import { getOfficialTemplate } from '../templates/officialTemplates.ts'
import { isCustomTemplateId, readCustomTemplateDefinition } from '../templates/customTemplates.ts'
import type { TemplateDefinition } from '../templates/templateDefinition.ts'
import { captureTemplateSnapshot, resolveTemplateSnapshot } from '../templates/templateSnapshot.ts'

import {
  createScheduleVersion,
  getEditableDraft,
  recoverEditableDraft,
  getCustomTemplate,
  getSchedule,
  getScheduleVersions,
  saveDraft,
  saveEditableDraft,
  verifyActiveHistorySource,
  type EditableDraftRecord,
} from './database.ts'

type TemplateId = string

export type DraftSaveStatus =
  | 'loading'
  | 'waiting'
  | 'saving'
  | 'saved'
  | 'error'

type VisualContent = Extract<ScheduleContent, { mode: 'visual' }>
type FreeTextContent = Extract<ScheduleContent, { mode: 'free-text' }>

export interface RestoredDraft {
  date: string
  values: Record<string, unknown>
  removedBlockIds: string[]
  freeTextBlocks: string[]
  freeText: string
  activeMode: ScheduleContent['mode']
}

interface DraftIdentity {
  scheduleId: string
  versionId: string
  createdAt: string
  versionCreatedAt: string
  historical?: boolean
}

interface DraftLoadState {
  key: string
  identity: DraftIdentity | null
  templateSnapshot: TemplateDefinition | null
}

interface UseDraftAutosaveOptions {
  templateId: TemplateId | null
  sessionId: string
  date: string
  values: Record<string, unknown>
  removedBlockIds: string[]
  freeTextBlocks: string[]
  freeText?: string
  activeMode?: ScheduleContent['mode']
  onRestore: (draft: RestoredDraft) => void
}

const AUTOSAVE_DELAY_MS = 750
const IDENTITY_STORAGE_PREFIX = 'sonoplastia:draft-identity:'

function getIdentityStorageKey(
  sessionId: string,
  templateId: TemplateId | null,
): string {
  return `${IDENTITY_STORAGE_PREFIX}${sessionId}:${templateId ?? 'free-text'}`
}

function readIdentity(
  sessionId: string,
  templateId: TemplateId | null,
): DraftIdentity | null {
  try {
    const raw = sessionStorage.getItem(
      getIdentityStorageKey(sessionId, templateId),
    )

    if (!raw) return null

    const parsed: unknown = JSON.parse(raw)

    if (!parsed || typeof parsed !== 'object') return null

    const candidate = parsed as Partial<DraftIdentity>

    if (
      typeof candidate.scheduleId !== 'string' ||
      typeof candidate.versionId !== 'string' ||
      typeof candidate.createdAt !== 'string' ||
      typeof candidate.versionCreatedAt !== 'string'
    ) {
      return null
    }

    return {
      scheduleId: candidate.scheduleId,
      versionId: candidate.versionId,
      createdAt: candidate.createdAt,
      versionCreatedAt: candidate.versionCreatedAt,
      historical: candidate.historical === true,
    }
  } catch {
    return null
  }
}

function writeIdentity(
  sessionId: string,
  templateId: TemplateId | null,
  identity: DraftIdentity,
): void {
  sessionStorage.setItem(
    getIdentityStorageKey(sessionId, templateId),
    JSON.stringify(identity),
  )
}

function createIdentity(now = new Date().toISOString()): DraftIdentity {

  return {
    scheduleId: crypto.randomUUID(),
    versionId: crypto.randomUUID(),
    createdAt: now,
    versionCreatedAt: now,
  }
}

/** Recuperação explícita: jamais reutiliza a identidade da sessão ou do histórico de origem. */
export async function prepareRecoveredDraft(source: Pick<EditableDraftRecord, 'id' | 'updatedAt'>): Promise<{
  sessionId: string
  templateId: TemplateId | null
}> {
  const { sessionId, draft } = await recoverEditableDraft(source.id, source.updatedAt)
  try {
    writeIdentity(sessionId, draft.templateId, createIdentity(draft.createdAt))
  } catch {
    throw new Error('A cópia foi salva, mas não foi possível abrir a nova sessão. Atualize a lista de rascunhos; os registros foram preservados.')
  }
  return { sessionId, templateId: draft.templateId }
}

export async function prepareHistoricalDraft(version: ScheduleVersionRecord): Promise<{
  sessionId: string
  templateId: TemplateId | null
}> {
  const schedule = await getSchedule(version.scheduleId)
  if (!schedule || schedule.deletedAt != null) {
    throw new Error('O cronograma de origem não está disponível.')
  }

  const versions = await getScheduleVersions(schedule.id)
  const source = versions.find((item) => item.id === version.id)
  if (!source) throw new Error('A versão de origem não está disponível.')

  let templateId: TemplateId | null = null
  if (source.content.mode === 'visual') {
    const id = source.content.templateId
    if (!getOfficialTemplate(id) && !isCustomTemplateId(id)) {
      throw new Error('O identificador histórico deste modelo é reservado ou inválido.')
    }
    if (!resolveTemplateSnapshot(source.content)) {
      throw new Error('A definição histórica deste modelo não está disponível.')
    }
    templateId = id
  }

  const sessionId = crypto.randomUUID()
  writeIdentity(sessionId, templateId, {
    scheduleId: schedule.id,
    versionId: source.id,
    createdAt: schedule.createdAt,
    versionCreatedAt: source.createdAt,
    historical: true,
  })
  return { sessionId, templateId }
}

function createContent(
  templateId: TemplateId | null,
  values: Record<string, unknown>,
  removedBlockIds: string[],
  freeTextBlocks: string[],
  freeText: string,
  activeMode: ScheduleContent['mode'],
  templateSnapshot: TemplateDefinition | null,
): ScheduleContent {
  if (activeMode === 'free-text') {
    return { mode: 'free-text', text: freeText }
  }

  if (!templateId) {
    throw new Error('Selecione um modelo para usar o editor visual.')
  }

  if (!templateSnapshot) throw new Error('A definição do modelo não está disponível.')
  return {
    mode: 'visual',
    templateId,
    values,
    removedBlockIds,
    freeTextBlocks,
    templateSnapshot: captureTemplateSnapshot(templateSnapshot, templateId),
  }
}

function sameSnapshot(
  first: ScheduleVersionRecord,
  date: string,
  content: ScheduleContent,
): boolean {
  if (first.date !== date || first.content.mode !== content.mode) return false
  if (first.content.mode === 'free-text' && content.mode === 'free-text') {
    return first.content.text === content.text
  }
  if (first.content.mode === 'visual' && content.mode === 'visual') {
    return first.content.templateId === content.templateId
      && JSON.stringify(first.content.values) === JSON.stringify(content.values)
      && JSON.stringify(first.content.removedBlockIds) === JSON.stringify(content.removedBlockIds)
      && JSON.stringify(first.content.freeTextBlocks ?? []) === JSON.stringify(content.freeTextBlocks ?? [])
      && JSON.stringify(resolveTemplateSnapshot(first.content)) === JSON.stringify(resolveTemplateSnapshot(content))
  }
  return false
}

function isCompatibleVersion(
  version: ScheduleVersionRecord,
  templateId: TemplateId | null,
): boolean {
  // A identidade já foi localizada pelo ID da versão dentro do cronograma.
  // Uma versão em texto livre também pode pertencer ao rascunho de um modelo.
  if (version.content.mode === 'free-text') return true

  return version.content.templateId === templateId
}

async function currentTemplateSnapshot(templateId: TemplateId): Promise<TemplateDefinition> {
  const official = getOfficialTemplate(templateId)
  if (official) return captureTemplateSnapshot(official, templateId)
  const record = await getCustomTemplate(templateId)
  if (!record) throw new Error('O modelo foi removido ou não está disponível.')
  return readCustomTemplateDefinition(record)
}

function emptyVisualContent(templateId: TemplateId, snapshot: TemplateDefinition): VisualContent {
  return {
    mode: 'visual', templateId, values: {}, removedBlockIds: [], freeTextBlocks: [],
    templateSnapshot: captureTemplateSnapshot(snapshot, templateId),
  }
}

export function useDraftAutosave({
  templateId,
  sessionId,
  date,
  values,
  removedBlockIds,
  freeTextBlocks,
  freeText = '',
  activeMode = templateId ? 'visual' : 'free-text',
  onRestore,
}: UseDraftAutosaveOptions) {
  const loadKey = `${templateId ?? 'free-text'}:${sessionId}`
  const draftId = `${sessionId}:${templateId ?? 'free-text'}`

  const [loadState, setLoadState] = useState<DraftLoadState>({
    key: '',
    identity: null,
    templateSnapshot: null,
  })
  const [saveStatus, setSaveStatus] =
    useState<DraftSaveStatus>('loading')
  const [versioning, setVersioning] = useState(false)
  const [versionMessage, setVersionMessage] = useState('')

  const initialDate = useRef(date)
  const restoreCallback = useRef(onRestore)
  const writeQueue = useRef<Promise<void>>(Promise.resolve())
  const revision = useRef(0)
  const versioningRef = useRef(false)
  const mountedRef = useRef(false)
  const baseline = useRef<ScheduleVersionRecord | null>(null)
  const persistSnapshotOnUnmount = useRef<(() => Promise<void>) | null>(null)
  const draftStamp = useRef<string | null>(null)
  const writeCurrentDraft = useCallback(async (draft: EditableDraftRecord) => {
    const saved = await saveEditableDraft(draft, draftStamp.current)
    draftStamp.current = saved.updatedAt
  }, [])

  useEffect(() => {
    restoreCallback.current = onRestore
  }, [onRestore])

  const ready =
    loadState.key === loadKey &&
    loadState.identity !== null

  const status = !ready && saveStatus !== 'error' ? 'loading' : saveStatus

  useEffect(() => {
    let cancelled = false

    baseline.current = null

    async function loadDraft() {
      try {
        let identity = readIdentity(sessionId, templateId)

        if (!identity) {
          identity = createIdentity()
          writeIdentity(sessionId, templateId, identity)
        }

        let baselineVersion: ScheduleVersionRecord | null = null
        let restored: RestoredDraft | null = null

        const editableDraft = await getEditableDraft(draftId)

        if (cancelled) return
        draftStamp.current = editableDraft?.updatedAt ?? null

        const schedule = await getSchedule(identity.scheduleId)

        if (cancelled) return

        // Identidades antigas já gravadas podem não ter a marca historical.
        const knownSource = identity.historical === true || identity.versionCreatedAt !== identity.createdAt || !!schedule
        if (knownSource) identity = { ...identity, historical: true }
        if (schedule && schedule.deletedAt == null) {
          const versions = await getScheduleVersions(identity.scheduleId)
          if (cancelled) return
          const candidate = versions.find(version => version.id === identity?.versionId)
          if (candidate && isCompatibleVersion(candidate, templateId)) baselineVersion = candidate
        }
        const sourceUnavailable = knownSource && !baselineVersion
        if (sourceUnavailable && !editableDraft) {
          throw new Error('A origem não está ativa e não há rascunho recuperável nesta sessão.')
        }
        // Se há rascunho, recuperá-lo sem substituir a identidade por outra silenciosamente.
        // O salvamento histórico revalida a origem; o usuário pode exportar o conteúdo em memória.

        const persistedVisual = editableDraft?.contents.visual
          ?? (baselineVersion?.content.mode === 'visual' ? baselineVersion.content : null)
        const templateSnapshot = templateId
          ? persistedVisual
            ? resolveTemplateSnapshot(persistedVisual)
            : await currentTemplateSnapshot(templateId)
          : null
        if (cancelled) return
        if (templateId && (!templateSnapshot || templateSnapshot.id !== templateId)) {
          throw new Error('A definição histórica do modelo não está disponível ou não corresponde ao rascunho.')
        }

        if (editableDraft) {
          const visual = editableDraft.contents.visual
          const text = editableDraft.contents.freeText

          restored = {
            date: editableDraft.date,
            values: visual?.values ?? {},
            removedBlockIds: visual?.removedBlockIds ?? [],
            freeTextBlocks: visual?.freeTextBlocks ?? [],
            freeText: text?.text ?? '',
            activeMode: editableDraft.activeMode,
          }
        } else if (baselineVersion) {
          const content = baselineVersion.content

          restored = {
            date: baselineVersion.date,
            values: content.mode === 'visual' ? content.values : {},
            removedBlockIds:
              content.mode === 'visual' ? content.removedBlockIds : [],
            freeTextBlocks: content.mode === 'visual' ? content.freeTextBlocks ?? [] : [],
            freeText: content.mode === 'free-text' ? content.text : '',
            activeMode: content.mode,
          }

          const visual =
            content.mode === 'visual'
              ? content
              : templateId
                ? emptyVisualContent(templateId, templateSnapshot!)
                : null

          const text: FreeTextContent | null =
            content.mode === 'free-text' ? content : null

          await writeCurrentDraft({
            id: draftId,
            templateId,
            date: restored.date,
            contents: {
              visual,
              freeText: text,
            },
            activeMode: content.mode,
            createdAt: baselineVersion.createdAt,
            updatedAt: new Date().toISOString(),
          })

          if (cancelled) return
        }

        // Fixar a definição também no primeiro carregamento, antes da edição e do autosave.
        if (!editableDraft && !baselineVersion && templateId && templateSnapshot) {
          await writeCurrentDraft({ id: draftId, templateId, date: initialDate.current,
            contents: { visual: emptyVisualContent(templateId, templateSnapshot), freeText: null },
            activeMode: 'visual', createdAt: identity.createdAt, updatedAt: new Date().toISOString() })
          if (cancelled) return
        }
        baseline.current = baselineVersion

        if (restored) {
          restoreCallback.current(restored)
        }

        if (cancelled) return

        setLoadState({ key: loadKey, identity, templateSnapshot })
        setSaveStatus('waiting')
        setVersionMessage(sourceUnavailable ? 'A origem não está ativa. O rascunho foi recuperado; restaure a origem antes de salvar no histórico ou exporte seu conteúdo.' : '')
      } catch (error) {
        if (cancelled) return

        setSaveStatus('error')
        setVersionMessage(
          error instanceof Error
            ? `Não foi possível carregar o rascunho: ${error.message}`
            : 'Não foi possível carregar o rascunho. Nenhuma versão nova foi criada.',
        )
      }
    }

    void loadDraft()

    return () => {
      cancelled = true
    }
  }, [draftId, loadKey, sessionId, templateId, writeCurrentDraft])

  useEffect(() => {
    if (!ready || !loadState.identity || versioningRef.current) return

    const currentRevision = ++revision.current
    const identity = loadState.identity
    const currentDate = date
    const currentTemplateId = templateId
    const currentTemplateSnapshot = loadState.templateSnapshot
    const currentValues = { ...values }
    const currentRemovedIds = [...removedBlockIds]
    const currentFragments = [...freeTextBlocks]
    const currentFreeText = freeText
    const currentMode = activeMode
    const currentDraftId = draftId

    const persistSnapshot = () => {
      const operation = writeQueue.current
        .catch(() => undefined)
        .then(async () => {
          if (
            currentRevision !== revision.current ||
            versioningRef.current
          ) {
            return
          }

          const previous = await getEditableDraft(currentDraftId)

          const visual: VisualContent | null = currentTemplateId
            ? {
                mode: 'visual',
                templateId: currentTemplateId,
                values: currentValues,
                removedBlockIds: currentRemovedIds,
                freeTextBlocks: currentFragments,
                templateSnapshot: captureTemplateSnapshot(currentTemplateSnapshot, currentTemplateId),
              }
            : previous?.contents.visual ?? null

          const text: FreeTextContent | null =
            previous?.contents.freeText
              ? {
                  mode: 'free-text',
                  text: currentFreeText,
                }
              : currentFreeText !== '' || currentMode === 'free-text'
                ? {
                    mode: 'free-text',
                    text: currentFreeText,
                  }
                : null

          await writeCurrentDraft({
            id: currentDraftId,
            templateId: currentTemplateId ?? previous?.templateId ?? null,
            date: currentDate,
            contents: { visual, freeText: text },
            activeMode: currentMode,
            createdAt: previous?.createdAt ?? identity.createdAt,
            updatedAt: new Date().toISOString(),
          })
        })

      writeQueue.current = operation
      return operation
    }

    persistSnapshotOnUnmount.current = async () => {
      if (currentRevision !== revision.current || versioningRef.current) return
      try {
        await persistSnapshot()
        if (mountedRef.current && currentRevision === revision.current && !versioningRef.current) setSaveStatus('saved')
      } catch (error) {
        if (mountedRef.current && currentRevision === revision.current) {
          setSaveStatus('error')
          setVersionMessage(error instanceof Error ? error.message : 'Não foi possível preservar o rascunho.')
        }
        throw error
      }
    }

    queueMicrotask(() => {
      if (mountedRef.current && currentRevision === revision.current && !versioningRef.current) setSaveStatus('waiting')
    })
    const timeoutId = window.setTimeout(() => {
      if (
        currentRevision !== revision.current ||
        versioningRef.current
      ) {
        return
      }

      setSaveStatus('saving')

      void persistSnapshot()
        .then(() => {
          if (currentRevision === revision.current && !versioningRef.current) {
            setSaveStatus('saved')
          }
        })
        .catch((error: unknown) => {
          if (currentRevision === revision.current) {
            setSaveStatus('error')
            setVersionMessage(error instanceof Error ? error.message : 'Não foi possível salvar o rascunho.')
          }
        })
    }, AUTOSAVE_DELAY_MS)

    return () => window.clearTimeout(timeoutId)
  }, [
    activeMode,
    date,
    draftId,
    freeText,
    loadState.identity,
    loadState.templateSnapshot,
    ready,
    removedBlockIds,
    freeTextBlocks,
    templateId,
    values,
    writeCurrentDraft,
  ])

  useEffect(() => {
    mountedRef.current = true
    const flush = () => {
      const persist = persistSnapshotOnUnmount.current
      if (persist) void persist().catch((error: unknown) => {
        console.error('Falha ao persistir o rascunho ao sair:', error)
      })
    }
    const onVisibility = () => { if (document.visibilityState === 'hidden') flush() }
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', flush)
    return () => {
      mountedRef.current = false
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])

  async function prepareInitialTemplate(nextTemplateId: TemplateId): Promise<string | null> {
    if (versioningRef.current) return null
    if (templateId !== null || !ready || !loadState.identity) {
      setVersionMessage('Aguarde o carregamento do rascunho antes de selecionar um modelo.')
      return null
    }

    versioningRef.current = true
    setVersioning(true)
    setSaveStatus('saving')
    setVersionMessage('')

    const identity = loadState.identity
    const currentDate = date
    const currentFreeText = freeText

    try {
      // Aguarda gravações já iniciadas; o bloqueio evita novos autosaves concorrentes.
      await writeQueue.current.catch(() => undefined)
      const previous = await getEditableDraft(draftId)
      const now = new Date().toISOString()
      const text: FreeTextContent = { mode: 'free-text', text: currentFreeText }

      // A origem continua disponível mesmo se a preparação do destino falhar.
      await writeCurrentDraft({
        id: draftId,
        templateId: null,
        date: currentDate,
        contents: { visual: null, freeText: text },
        activeMode: 'free-text',
        createdAt: previous?.createdAt ?? identity.createdAt,
        updatedAt: now,
      })

      const originSchedule = await getSchedule(identity.scheduleId)
      const originVersion = baseline.current
      if ((identity.historical || originVersion) && !originSchedule) {
        throw new Error('O cronograma de origem não está disponível.')
      }
      if (originSchedule && originSchedule.deletedAt != null) {
        throw new Error('O cronograma de origem está na lixeira.')
      }
      if (originSchedule) {
        const version = await verifyActiveHistorySource({ scheduleId: identity.scheduleId, versionId: identity.versionId })
        if (version.content.mode !== 'free-text') {
          throw new Error('A versão em texto livre vinculada ao rascunho não está disponível.')
        }
      }

      // Uma nova sessão evita sobrescrever qualquer rascunho de outro modelo.
      // O ID do cronograma e a versão-base permanecem os mesmos.
      const nextSessionId = crypto.randomUUID()
      const nextDraftId = `${nextSessionId}:${nextTemplateId}`
      if (await getEditableDraft(nextDraftId) || readIdentity(nextSessionId, nextTemplateId)) {
        throw new Error('Já existe um rascunho no destino. Tente novamente.')
      }

      await saveEditableDraft({
        id: nextDraftId,
        templateId: nextTemplateId,
        date: currentDate,
        contents: { visual: emptyVisualContent(nextTemplateId, await currentTemplateSnapshot(nextTemplateId)), freeText: text },
        activeMode: 'visual',
        createdAt: now,
        updatedAt: now,
      })
      writeIdentity(nextSessionId, nextTemplateId, {
        ...identity,
        historical: identity.historical === true || originVersion !== null,
      })

      // A gravação explícita acima já preservou a origem; invalida callbacks antigos.
      ++revision.current
      persistSnapshotOnUnmount.current = null
      if (!mountedRef.current) return null
      setSaveStatus('saved')
      return nextSessionId
    } catch (error) {
      if (mountedRef.current) {
        setSaveStatus('error')
        setVersionMessage(error instanceof Error
          ? `Não foi possível preparar o modelo: ${error.message}`
          : 'Não foi possível preparar o modelo. Tente novamente.')
      }
      return null
    } finally {
      versioningRef.current = false
      if (mountedRef.current) setVersioning(false)
    }
  }

  // A conversão usa o mesmo caminho de gravação explícita, com data confirmada.
  // Retorna true apenas quando a versão foi realmente salva ou já existe ativa e idêntica.
  const saveNewVersion = useCallback(async (originalForConversion?: { date: string; values: Record<string, unknown>; freeTextBlocks: string[] }): Promise<boolean> => {
    if (!ready || !loadState.identity) {
      setVersionMessage(
        'Aguarde o carregamento do rascunho antes de salvar uma versão.',
      )
      return false
    }

    if (versioningRef.current || (originalForConversion && (activeMode !== 'free-text' || !freeText.trim() || !templateId || !loadState.templateSnapshot))) return false

    versioningRef.current = true
    setVersioning(true)
    setVersionMessage('')
    setSaveStatus('saving')

    const currentRevision = ++revision.current
    const identity = loadState.identity
    const currentDate = originalForConversion?.date ?? date
    const currentValues = { ...values }
    const currentRemovedIds = [...removedBlockIds]
    const currentFragments = [...freeTextBlocks]
    const currentFreeText = freeText
    const currentMode = activeMode
    const now = new Date().toISOString()

    let content: ScheduleContent

    try {
      content = createContent(
        templateId,
        currentValues,
        currentRemovedIds,
        currentFragments,
        currentFreeText,
        currentMode,
        loadState.templateSnapshot,
      )
    } catch (error) {
      versioningRef.current = false
      setVersioning(false)
      setSaveStatus('error')
      setVersionMessage(
        error instanceof Error ? error.message : 'Conteúdo inválido.',
      )
      return false
    }

    const operation = writeQueue.current
      .catch(() => undefined)
      .then(async () => {
        if (currentRevision !== revision.current) return false

        const source = baseline.current || identity.historical || identity.versionCreatedAt !== identity.createdAt
          ? { scheduleId: identity.scheduleId, versionId: identity.versionId } : undefined
        const previousVersion = source ? await verifyActiveHistorySource(source) : null
        if (previousVersion && !isCompatibleVersion(previousVersion, templateId)) throw new Error('A versão de origem não corresponde ao modelo deste rascunho.')
        // Nunca reutilizar um ID ausente para criar um cronograma. Uma nova criação recebe um ID novo.
        let targetIdentity = previousVersion ? identity : createIdentity(now)
        if (previousVersion && previousVersion.date !== currentDate) targetIdentity = createIdentity(now)

        if (originalForConversion) {
          const existing = await getSchedule(targetIdentity.scheduleId)
          if (existing?.deletedAt != null) throw new Error('O cronograma está na lixeira.')
          const versions = existing ? await getScheduleVersions(targetIdentity.scheduleId) : []
          const alreadySaved = versions.some(v => sameSnapshot(v, currentDate, content))
          // Reservar espaço para a futura versão visual; o limite transacional continua no banco.
          if (versions.length + (alreadySaved ? 0 : 1) >= 10) {
            throw new Error('Não há espaço para preservar o original e salvar uma versão visual. Revise o histórico antes de converter.')
          }
        }
        const previousDraft = await getEditableDraft(draftId)

        const visual: VisualContent | null =
          templateId
            ? {
                mode: 'visual',
                templateId,
                values: currentValues,
                removedBlockIds: currentRemovedIds,
                freeTextBlocks: currentFragments,
                templateSnapshot: captureTemplateSnapshot(loadState.templateSnapshot, templateId),
              }
            : previousDraft?.contents.visual ?? null

        // Usa também o texto livre em memória ao salvar uma versão visual antes do autosave.
        const text: FreeTextContent | null =
          currentMode === 'free-text' || currentFreeText !== '' || previousDraft?.contents.freeText
            ? { mode: 'free-text', text: currentFreeText }
            : null

        await writeCurrentDraft({
          id: draftId,
          templateId: templateId ?? previousDraft?.templateId ?? null,
          date: originalForConversion ? date : currentDate,
          contents: { visual, freeText: text },
          activeMode: currentMode,
          createdAt: previousDraft?.createdAt ?? targetIdentity.createdAt,
          updatedAt: now,
        })

        async function persistConvertedDraft() {
          if (!originalForConversion) return
          if (!visual || !text) throw new Error('Rascunho visual ou original não disponível.')
          await writeCurrentDraft({ id: draftId, templateId: visual.templateId, date: currentDate,
            contents: { visual: { ...visual, values: originalForConversion.values, freeTextBlocks: originalForConversion.freeTextBlocks }, freeText: text },
            activeMode: 'visual', createdAt: previousDraft?.createdAt ?? targetIdentity.createdAt, updatedAt: new Date().toISOString() })
        }
        function adoptVersion(version: ScheduleVersionRecord): boolean {
          const updatedIdentity: DraftIdentity = { ...targetIdentity, versionId: version.id, versionCreatedAt: version.createdAt, historical: true }
          baseline.current = version
          setLoadState({ key: loadKey, identity: updatedIdentity, templateSnapshot: loadState.templateSnapshot })
          // A versão já foi gravada; uma falha de sessionStorage não deve induzir nova gravação.
          try { writeIdentity(sessionId, templateId, updatedIdentity); return true } catch { return false }
        }
        const matchingVersion = originalForConversion
          ? (await getScheduleVersions(targetIdentity.scheduleId)).find(v => sameSnapshot(v, currentDate, content))
          : previousVersion && sameSnapshot(previousVersion, currentDate, content) ? previousVersion : undefined
        if (matchingVersion) {
          const confirmed = await verifyActiveHistorySource({ scheduleId: targetIdentity.scheduleId, versionId: matchingVersion.id })
          const identitySaved = adoptVersion(confirmed)
          await persistConvertedDraft()
          setSaveStatus('saved')
          setVersionMessage(identitySaved
            ? 'Nenhuma alteração nova foi detectada. O histórico foi mantido sem duplicação.'
            : 'A versão existe no histórico, mas a sessão não pôde ser atualizada. Exporte o rascunho antes de recarregar.')
          return true
        }

        const version: ScheduleVersionRecord = {
          id: crypto.randomUUID(),
          scheduleId: targetIdentity.scheduleId,
          date: currentDate,
          content,
          sourceTemplateId: content.mode === 'visual'
            ? content.templateId
            : null,
          createdAt: now,
          deletedAt: null,
        }

        const existingSchedule = await getSchedule(targetIdentity.scheduleId)

        if (!existingSchedule) {
          if (source && targetIdentity.scheduleId === source.scheduleId) {
            throw new Error('O cronograma de origem não está mais disponível.')
          }
          const schedule: ScheduleRecord = {
            id: targetIdentity.scheduleId,
            name: `Cronograma ${currentDate}`,
            createdAt: targetIdentity.createdAt,
            updatedAt: now,
            deletedAt: null,
          }

          await saveDraft(schedule, version, { newScheduleOnly: true, source })
        } else {
          if (!source || targetIdentity.scheduleId !== source.scheduleId) throw new Error('O identificador do novo cronograma já está em uso.')
          if (existingSchedule.deletedAt != null) {
            throw new Error(
              'Este cronograma está na lixeira. Restaure-o antes de criar uma versão.',
            )
          }

          await createScheduleVersion(targetIdentity.scheduleId, version, source)
        }

        const identitySaved = adoptVersion(version)
        await persistConvertedDraft()
        setSaveStatus('saved')
        setVersionMessage(identitySaved
          ? 'Nova versão salva no histórico. O rascunho editável continua separado.'
          : 'Nova versão salva no histórico, mas a sessão não pôde ser atualizada. Exporte o rascunho antes de recarregar.')
        return true
      })

    writeQueue.current = operation.then(() => undefined, () => undefined)

    try {
      return await operation
    } catch (error) {
      setSaveStatus('error')
      setVersionMessage(
        error instanceof Error
          ? `Não foi possível salvar a versão: ${error.message}`
          : 'Não foi possível salvar a versão. O rascunho editável foi mantido.',
      )
      return false
    } finally {
      versioningRef.current = false
      setVersioning(false)
    }
  }, [
    activeMode,
    date,
    draftId,
    freeText,
    loadKey,
    loadState.identity,
    loadState.templateSnapshot,
    ready,
    removedBlockIds,
    freeTextBlocks,
    sessionId,
    templateId,
    values,
    writeCurrentDraft,
  ])

  return {
    status,
    templateSnapshot: ready ? loadState.templateSnapshot : null,
    prepareInitialTemplate,
    saveNewVersion,
    versionMessage,
    versioning,
  }
}