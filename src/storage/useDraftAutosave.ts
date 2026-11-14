import { useCallback, useEffect, useRef, useState } from 'react'

import type {
  ScheduleContent,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../backup/backupSchema.ts'
import type { TemplateId } from '../templates/officialTemplates.ts'

import {
  createScheduleVersion,
  getEditableDraft,
  getSchedule,
  getScheduleVersions,
  saveDraft,
  saveEditableDraft,
} from './database.ts'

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
}

interface UseDraftAutosaveOptions {
  templateId: TemplateId | null
  sessionId: string
  date: string
  values: Record<string, unknown>
  removedBlockIds: string[]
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

function createIdentity(): DraftIdentity {
  const now = new Date().toISOString()

  return {
    scheduleId: crypto.randomUUID(),
    versionId: crypto.randomUUID(),
    createdAt: now,
    versionCreatedAt: now,
  }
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
    if (id !== 'saturday' && id !== 'sunday') {
      throw new Error('Este modelo ainda não pode ser editado pelo editor visual.')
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
  freeText: string,
  activeMode: ScheduleContent['mode'],
): ScheduleContent {
  if (activeMode === 'free-text') {
    return { mode: 'free-text', text: freeText }
  }

  if (!templateId) {
    throw new Error('Selecione um modelo para usar o editor visual.')
  }

  return {
    mode: 'visual',
    templateId,
    values,
    removedBlockIds,
  }
}

function sameSnapshot(
  first: ScheduleVersionRecord,
  date: string,
  content: ScheduleContent,
): boolean {
  return (
    first.date === date &&
    JSON.stringify(first.content) === JSON.stringify(content)
  )
}

function isCompatibleVersion(
  version: ScheduleVersionRecord,
  templateId: TemplateId | null,
): boolean {
  if (templateId === null) {
    return version.content.mode === 'free-text'
  }

  return (
    version.content.mode === 'visual' &&
    version.content.templateId === templateId
  )
}

function emptyVisualContent(
  templateId: TemplateId,
): VisualContent {
  return {
    mode: 'visual',
    templateId,
    values: {},
    removedBlockIds: [],
  }
}

export function useDraftAutosave({
  templateId,
  sessionId,
  date,
  values,
  removedBlockIds,
  freeText = '',
  activeMode = templateId ? 'visual' : 'free-text',
  onRestore,
}: UseDraftAutosaveOptions) {
  const loadKey = `${templateId ?? 'free-text'}:${sessionId}`
  const draftId = `${sessionId}:${templateId ?? 'free-text'}`

  const [loadState, setLoadState] = useState<DraftLoadState>({
    key: '',
    identity: null,
  })
  const [saveStatus, setSaveStatus] =
    useState<DraftSaveStatus>('loading')
  const [versioning, setVersioning] = useState(false)
  const [versionMessage, setVersionMessage] = useState('')

  const restoreCallback = useRef(onRestore)
  const writeQueue = useRef<Promise<void>>(Promise.resolve())
  const revision = useRef(0)
  const versioningRef = useRef(false)
  const baseline = useRef<ScheduleVersionRecord | null>(null)
  const persistSnapshotOnUnmount = useRef<(() => Promise<void>) | null>(null)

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

        const schedule = await getSchedule(identity.scheduleId)

        if (cancelled) return

        if (identity.historical && (!schedule || schedule.deletedAt != null)) {
          throw new Error('O cronograma de origem não está disponível.')
        }

        if (schedule && schedule.deletedAt == null) {
          const versions = await getScheduleVersions(identity.scheduleId, {
            includeDeleted: identity.historical === true,
          })

          if (cancelled) return

          const candidate = versions.find(
            (version) => version.id === identity?.versionId,
          )

          if (
            candidate &&
            (isCompatibleVersion(candidate, templateId) ||
              (identity.historical && candidate.content.mode === 'free-text'))
          ) {
            baselineVersion = candidate
          } else {
            if (identity.historical) {
              throw new Error('A versão vinculada ao rascunho não está disponível.')
            }
            identity = createIdentity()
            writeIdentity(sessionId, templateId, identity)
          }
        }

        if (editableDraft) {
          const visual = editableDraft.contents.visual
          const text = editableDraft.contents.freeText

          restored = {
            date: editableDraft.date,
            values: visual?.values ?? {},
            removedBlockIds: visual?.removedBlockIds ?? [],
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
            freeText: content.mode === 'free-text' ? content.text : '',
            activeMode: content.mode,
          }

          const visual =
            content.mode === 'visual'
              ? content
              : templateId
                ? emptyVisualContent(templateId)
                : null

          const text: FreeTextContent | null =
            content.mode === 'free-text' ? content : null

          await saveEditableDraft({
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

        baseline.current = baselineVersion

        if (restored) {
          restoreCallback.current(restored)
        }

        if (cancelled) return

        setLoadState({ key: loadKey, identity })
        setSaveStatus('waiting')
        setVersionMessage('')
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
  }, [draftId, loadKey, sessionId, templateId])

  useEffect(() => {
    if (!ready || !loadState.identity || versioningRef.current) return

    const currentRevision = ++revision.current
    const identity = loadState.identity
    const currentDate = date
    const currentTemplateId = templateId
    const currentValues = { ...values }
    const currentRemovedIds = [...removedBlockIds]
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

          await saveEditableDraft({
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
      if (
        currentRevision !== revision.current ||
        versioningRef.current
      ) {
        return
      }

      await persistSnapshot()
    }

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
          if (currentRevision === revision.current) {
            setSaveStatus('saved')
          }
        })
        .catch(() => {
          if (currentRevision === revision.current) {
            setSaveStatus('error')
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
    ready,
    removedBlockIds,
    templateId,
    values,
  ])

  useEffect(() => {
    return () => {
      const persist = persistSnapshotOnUnmount.current
      if (!persist) return

      void persist().catch((error: unknown) => {
        console.error('Falha ao persistir o rascunho ao sair:', error)
      })
    }
  }, [])

  const saveNewVersion = useCallback(async () => {
    if (!ready || !loadState.identity) {
      setVersionMessage(
        'Aguarde o carregamento do rascunho antes de salvar uma versão.',
      )
      return
    }

    if (versioningRef.current) return

    versioningRef.current = true
    setVersioning(true)
    setVersionMessage('')
    setSaveStatus('saving')

    const currentRevision = ++revision.current
    const identity = loadState.identity
    const currentDate = date
    const currentValues = { ...values }
    const currentRemovedIds = [...removedBlockIds]
    const currentFreeText = freeText
    const currentMode = activeMode
    const now = new Date().toISOString()

    let content: ScheduleContent

    try {
      content = createContent(
        templateId,
        currentValues,
        currentRemovedIds,
        currentFreeText,
        currentMode,
      )
    } catch (error) {
      versioningRef.current = false
      setVersioning(false)
      setSaveStatus('error')
      setVersionMessage(
        error instanceof Error ? error.message : 'Conteúdo inválido.',
      )
      return
    }

    const operation = writeQueue.current
      .catch(() => undefined)
      .then(async () => {
        if (currentRevision !== revision.current) return

        const previousVersion = baseline.current
        let targetIdentity = identity

        if (previousVersion && previousVersion.date !== currentDate) {
          targetIdentity = createIdentity()
          writeIdentity(sessionId, templateId, targetIdentity)
        }

        const previousDraft = await getEditableDraft(draftId)

        const visual: VisualContent | null =
          templateId
            ? {
                mode: 'visual',
                templateId,
                values: currentValues,
                removedBlockIds: currentRemovedIds,
              }
            : previousDraft?.contents.visual ?? null

        const text: FreeTextContent | null =
          currentMode === 'free-text'
            ? { mode: 'free-text', text: currentFreeText }
            : previousDraft?.contents.freeText ?? null

        await saveEditableDraft({
          id: draftId,
          templateId: templateId ?? previousDraft?.templateId ?? null,
          date: currentDate,
          contents: { visual, freeText: text },
          activeMode: currentMode,
          createdAt: previousDraft?.createdAt ?? targetIdentity.createdAt,
          updatedAt: now,
        })

        if (
          previousVersion &&
          sameSnapshot(previousVersion, currentDate, content)
        ) {
          setSaveStatus('saved')
          setVersionMessage(
            'Nenhuma alteração nova foi detectada. O histórico foi mantido sem duplicação.',
          )
          return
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
          if (targetIdentity.historical) {
            throw new Error('O cronograma de origem não está mais disponível.')
          }
          const schedule: ScheduleRecord = {
            id: targetIdentity.scheduleId,
            name: `Cronograma ${currentDate}`,
            createdAt: targetIdentity.createdAt,
            updatedAt: now,
            deletedAt: null,
          }

          await saveDraft(schedule, version)
        } else {
          if (existingSchedule.deletedAt !== null) {
            throw new Error(
              'Este cronograma está na lixeira. Restaure-o antes de criar uma versão.',
            )
          }

          await createScheduleVersion(targetIdentity.scheduleId, version)
        }

        const updatedIdentity: DraftIdentity = {
          ...targetIdentity,
          versionId: version.id,
          versionCreatedAt: version.createdAt,
        }

        writeIdentity(sessionId, templateId, updatedIdentity)
        baseline.current = version

        setLoadState({
          key: loadKey,
          identity: updatedIdentity,
        })
        setSaveStatus('saved')
        setVersionMessage(
          'Nova versão salva no histórico. O rascunho editável continua separado.',
        )
      })

    writeQueue.current = operation

    try {
      await operation
    } catch (error) {
      setSaveStatus('error')
      setVersionMessage(
        error instanceof Error
          ? `Não foi possível salvar a versão: ${error.message}`
          : 'Não foi possível salvar a versão. O rascunho editável foi mantido.',
      )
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
    ready,
    removedBlockIds,
    sessionId,
    templateId,
    values,
  ])

  return {
    status,
    saveNewVersion,
    versionMessage,
    versioning,
  }
}