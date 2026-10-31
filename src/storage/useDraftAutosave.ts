import { useCallback, useEffect, useRef, useState } from 'react'

import type {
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

export interface RestoredDraft {
  date: string
  values: Record<string, unknown>
  removedBlockIds: string[]
}

interface DraftIdentity {
  scheduleId: string
  versionId: string
  createdAt: string
  versionCreatedAt: string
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
  onRestore: (draft: RestoredDraft) => void
}

const AUTOSAVE_DELAY_MS = 750
const IDENTITY_STORAGE_PREFIX = 'sonoplastia:draft-identity:'

function getIdentityStorageKey(
  sessionId: string,
  templateId: TemplateId,
): string {
  return `${IDENTITY_STORAGE_PREFIX}${sessionId}:${templateId}`
}

function readIdentity(
  sessionId: string,
  templateId: TemplateId,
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
    }
  } catch {
    return null
  }
}

function writeIdentity(
  sessionId: string,
  templateId: TemplateId,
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

function createContent(
  templateId: TemplateId,
  values: Record<string, unknown>,
  removedBlockIds: string[],
): ScheduleVersionRecord['content'] {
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
  content: ScheduleVersionRecord['content'],
): boolean {
  return (
    first.date === date &&
    JSON.stringify(first.content) === JSON.stringify(content)
  )
}

function isValidVisualVersion(
  version: ScheduleVersionRecord,
  templateId: TemplateId,
): boolean {
  return (
    version.status === 'draft' &&
    version.finalizedAt === null &&
    version.content.mode === 'visual' &&
    version.content.templateId === templateId
  )
}

export function useDraftAutosave({
  templateId,
  sessionId,
  date,
  values,
  removedBlockIds,
  onRestore,
}: UseDraftAutosaveOptions) {
  const loadKey = `${templateId ?? 'none'}:${sessionId}`
  const draftId = `${sessionId}:${templateId ?? 'none'}`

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
    templateId !== null &&
    loadState.key === loadKey &&
    loadState.identity !== null

  const status = !templateId ? 'waiting' : !ready ? 'loading' : saveStatus

  /*
   * Recupera primeiro o rascunho editável. Se ele ainda não existir,
   * tenta recuperar a versão anteriormente associada à sessão.
   * A recuperação nunca exclui nem modifica versões históricas.
   */
  useEffect(() => {
    let cancelled = false

    baseline.current = null

    if (!templateId) return

    const currentTemplateId = templateId

    async function loadDraft() {
      try {
        let identity = readIdentity(sessionId, currentTemplateId)

        if (!identity) {
          identity = createIdentity()
          writeIdentity(sessionId, currentTemplateId, identity)
        }

        let baselineVersion: ScheduleVersionRecord | null = null
        let restored: RestoredDraft | null = null

        const editableDraft = await getEditableDraft(draftId)

        if (cancelled) return

        const schedule = await getSchedule(identity.scheduleId)

        if (cancelled) return

        if (schedule && schedule.deletedAt === null) {
          const versions = await getScheduleVersions(identity.scheduleId)

          if (cancelled) return

          const candidate = versions.find(
            (version) => version.id === identity?.versionId,
          )

          if (
            candidate &&
            isValidVisualVersion(candidate, currentTemplateId)
          ) {
            baselineVersion = candidate
          } else {
            identity = createIdentity()
            writeIdentity(sessionId, currentTemplateId, identity)
          }
        }

        if (editableDraft) {
          restored = {
            date: editableDraft.date,
            values: editableDraft.values,
            removedBlockIds: editableDraft.removedBlockIds,
          }
        } else if (baselineVersion) {
          restored = {
            date: baselineVersion.date,
            values: baselineVersion.content.mode === 'visual'
              ? baselineVersion.content.values
              : {},
            removedBlockIds: baselineVersion.content.mode === 'visual'
              ? baselineVersion.content.removedBlockIds
              : [],
          }

          /*
           * Migra o conteúdo recuperado para drafts. A versão original
           * permanece intacta no histórico.
           */
          await saveEditableDraft({
            id: draftId,
            templateId: currentTemplateId,
            date: restored.date,
            values: restored.values,
            removedBlockIds: restored.removedBlockIds,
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
      } catch {
        if (cancelled) return

        setSaveStatus('error')
        setVersionMessage(
          'Não foi possível carregar o rascunho. Nenhuma versão nova foi criada.',
        )
      }
    }

    void loadDraft()

    return () => {
      cancelled = true
    }
  }, [draftId, loadKey, sessionId, templateId])


  /*
   * Autosave grava somente em drafts. O cleanup também persiste o snapshot
   * anterior, evitando perda quando o componente desmonta ou os dados mudam.
   */
  useEffect(() => {
    if (!templateId || !ready || !loadState.identity) return
    if (versioningRef.current) return

    const currentRevision = ++revision.current
    const identity = loadState.identity
    const contentValues = { ...values }
    const removedIds = [...removedBlockIds]
    const currentDate = date
    const currentTemplateId = templateId
    const currentDraftId = draftId

    const persistSnapshot = () => {
      const operation = writeQueue.current
        .catch(() => undefined)
        .then(async () => {
          if (currentRevision !== revision.current || versioningRef.current) {
            return
          }

          await saveEditableDraft({
            id: currentDraftId,
            templateId: currentTemplateId,
            date: currentDate,
            values: contentValues,
            removedBlockIds: removedIds,
            createdAt: identity.createdAt,
            updatedAt: new Date().toISOString(),
          })
        })

      writeQueue.current = operation
      return operation
    }
    persistSnapshotOnUnmount.current = async () => {
      if (currentRevision !== revision.current || versioningRef.current) return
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

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [
    date,
    draftId,
    loadState.identity,
    ready,
    removedBlockIds,
    templateId,
    values,
    versioning,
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
    if (!templateId || !ready || !loadState.identity) {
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

    /*
     * Invalida qualquer autosave pendente. A operação explícita entra
     * na mesma fila para evitar concorrência com gravações anteriores.
     */
    const currentRevision = ++revision.current
    const identity = loadState.identity
    const currentDate = date
    const currentValues = { ...values }
    const currentRemovedIds = [...removedBlockIds]
    const content = createContent(
      templateId,
      currentValues,
      currentRemovedIds,
    )
    const now = new Date().toISOString()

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

        await saveEditableDraft({ id: draftId, templateId, date: currentDate, values: currentValues, removedBlockIds: currentRemovedIds, createdAt: targetIdentity.createdAt, updatedAt: now })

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
          status: 'draft',
          content,
          sourceTemplateId: templateId,
          createdAt: now,
          finalizedAt: null,
          deletedAt: null,
        }

        const existingSchedule = await getSchedule(targetIdentity.scheduleId)

        if (!existingSchedule) {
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

          /*
           * A versão anterior não é regravada. Uma versão adicional
           * recebe um ID novo e é anexada ao histórico.
           */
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
    date,
    draftId,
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
