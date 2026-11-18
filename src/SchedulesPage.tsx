import { useEffect, useRef, useState } from 'react'
import type {
  ScheduleRecord,
  ScheduleVersionRecord,
} from './backup/backupSchema.ts'
import {
  markScheduleDeleted,
  markVersionDeleted,
  getScheduleVersions,
  getSchedules,
  duplicateSchedule,
  verifyActiveHistorySource,
} from './storage/database.ts'
import { resolveTemplateSnapshot } from './templates/templateSnapshot.ts'
import { OperationDialog, type OperationRequest } from './OperationDialog.tsx'

import { filterHistory, historyDateLabel as formatDate, historyTemplateLabel as getTemplateLabel, historyTypeOptions, type ScheduleListItem } from './storage/historyList.ts'

interface SchedulesPageProps {
  onCreate: () => void
  onEditVersion: (version: ScheduleVersionRecord) => Promise<void>
}

function formatTimestamp(value: string): string {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return 'Data de atualização indisponível'
  }

  return `Atualizado em ${new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)}`
}

function formatValue(value: unknown): string {
  if (value === null || value === undefined || value === '') {
    return '—'
  }

  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }

  if (Array.isArray(value)) {
    const items = value
      .map((item) => formatValue(item))
      .filter((item) => item !== '—')

    return items.length > 0 ? items.join(' · ') : '—'
  }

  if (typeof value === 'object') {
    const labels: Record<string, string> = {
      name: 'Nome',
      number: 'Número',
      value: 'Valor',
      type: 'Tipo',
      items: 'Itens',
    }

    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== null && item !== undefined && item !== '')
      .map(([key, item]) => {
        const formatted = formatValue(item)
        if (formatted === '—') return ''
        return `${labels[key] ?? key}: ${formatted}`
      })
      .filter(Boolean)

    return entries.length > 0 ? entries.join(' · ') : '—'
  }

  return String(value)
}

function getFieldLabel(
  version: ScheduleVersionRecord,
  key: string,
): string {
  if (version.content.mode === 'visual') {
    const template = resolveTemplateSnapshot(version.content)

    const block = template?.blocks.find((item) => item.id === key)
    if (block) return block.title
  }

  return key
    .split('-')
    .map((part) => part.charAt(0).toLocaleUpperCase('pt-BR') + part.slice(1))
    .join(' ')
}

function getVersionDescription(version: ScheduleVersionRecord): string {
  if (version.content.mode === 'free-text') {
    return version.content.text.trim()
      ? 'Versão de texto livre'
      : 'Texto livre sem conteúdo'
  }

  const fieldCount = Object.keys(version.content.values).length
  const removedCount = version.content.removedBlockIds.length

  return `${fieldCount} campos armazenados${
    removedCount > 0 ? ` · ${removedCount} blocos removidos` : ''
  }`
}

interface DuplicateTarget {
  schedule: ScheduleRecord
  version: ScheduleVersionRecord
  activeVersionIds: string[]
}

function DuplicateDialog({ target, onCancel, onCopied }: {
  target: DuplicateTarget
  onCancel: () => void
  onCopied: (schedule: ScheduleRecord) => void
}) {
  const [mode, setMode] = useState<'selected' | 'all'>('selected')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const running = useRef(false)
  useEffect(() => {
    const element = dialog.current
    if (element && !element.open) element.showModal()
    return () => { if (element?.open) element.close() }
  }, [])

  async function confirm() {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError('')
    try {
      const copy = await duplicateSchedule(target.schedule.id, mode === 'selected'
        ? { mode, versionId: target.version.id }
        : { mode, expectedVersionIds: target.activeVersionIds })
      onCopied(copy)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível duplicar o cronograma. O original não foi alterado.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }

  return <dialog ref={dialog} className="editor-review-dialog" aria-label="Duplicar cronograma" onCancel={event => { event.preventDefault(); if (!running.current) onCancel() }}>
    <div className="editor-panel editor-review-content">
      <h2>Duplicar cronograma</h2>
      <p>Nome da cópia: <strong>{target.schedule.name || 'Cronograma sem nome'} (Cópia)</strong></p>
      <fieldset className="history-duplicate-options" disabled={busy}>
        <legend>O que deseja copiar?</legend>
        <label><input type="radio" name="duplicate-mode" checked={mode === 'selected'} onChange={() => setMode('selected')} />
          <span><strong>Somente a versão selecionada</strong><br />{formatDate(target.version.date)} · {getTemplateLabel(target.version)}</span>
        </label>
        <label><input type="radio" name="duplicate-mode" checked={mode === 'all'} onChange={() => setMode('all')} />
          <span><strong>Todo o histórico ativo</strong><br />{target.activeVersionIds.length} versão(ões)</span>
        </label>
      </fieldset>
      <p>O original, a lixeira e os rascunhos não salvos permanecem intactos. A cópia ocupa uma vaga de cronograma ativo.</p>
      {error && <p className="editor-error" role="alert">{error}</p>}
      <div className="preview-actions">
        <button type="button" className="button button-outline" disabled={busy} onClick={onCancel}>Cancelar</button>
        <button type="button" className="button button-primary" disabled={busy} onClick={() => void confirm()}>{busy ? 'Duplicando…' : 'Confirmar duplicação'}</button>
      </div>
    </div>
  </dialog>
}

export function SchedulesPage({ onCreate, onEditVersion }: SchedulesPageProps) {
  const [items, setItems] = useState<ScheduleListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('')
  const [duplicateTarget, setDuplicateTarget] = useState<DuplicateTarget | null>(null)
  const [duplicateFeedback, setDuplicateFeedback] = useState('')
  const [operation, setOperation] = useState<OperationRequest | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [selectedSchedule, setSelectedSchedule] =
    useState<ScheduleRecord | null>(null)
  const [historyResult, setHistoryResult] = useState<{
    scheduleId: string
    reloadKey: number
    versions: ScheduleVersionRecord[]
    error: string | null
  } | null>(null)
  const [selectedVersionId, setSelectedVersionId] = useState('')
  const [historyReloadKey, setHistoryReloadKey] = useState(0)
  function requestDeleteSchedule(schedule: ScheduleRecord) {
    setOperation({ title: 'Mover cronograma para a lixeira?', description: `O cronograma "${schedule.name}" e suas versões serão preservados para restauração.`,
      confirmLabel: 'Mover para a lixeira', focusAfterSuccess: 'page-heading', onConfirm: () => handleDeleteSchedule(schedule) })
  }
  const handleDeleteSchedule = async (schedule: ScheduleRecord) => {
    setDeletingScheduleId(schedule.id)

    try {
      await markScheduleDeleted(schedule.id, new Date().toISOString())

      setSelectedSchedule((current) =>
        current?.id === schedule.id ? null : current,
      )
      setHistoryResult((current) =>
        current?.scheduleId === schedule.id ? null : current,
      )
      setReloadKey((current) => current + 1)
    } finally {
      setDeletingScheduleId('')
    }
  }
  const [deletingScheduleId, setDeletingScheduleId] = useState('')
  const [deletingVersionId, setDeletingVersionId] = useState('')
  const [editingVersionId, setEditingVersionId] = useState('')
  const [editError, setEditError] = useState('')

  async function handleEditVersion(version: ScheduleVersionRecord) {
    if (editingVersionId) return
    setEditError('')
    setEditingVersionId(version.id)
    try {
      const source = await verifyActiveHistorySource({ scheduleId: version.scheduleId, versionId: version.id })
      await onEditVersion(source)
    } catch (error) {
      setEditError(error instanceof Error ? error.message : 'Não foi possível abrir esta versão.')
    } finally {
      setEditingVersionId('')
    }
  }

  function requestDeleteVersion(version: ScheduleVersionRecord) {
    setOperation({ title: 'Mover versão para a lixeira?', description: `Esta versão de "${selectedSchedule?.name ?? 'cronograma'}" poderá ser restaurada. As demais versões permanecem intactas.`,
      confirmLabel: 'Mover versão', onConfirm: () => handleDeleteVersion(version) })
  }
  async function handleDeleteVersion(version: ScheduleVersionRecord) {
    setDeletingVersionId(version.id)

    try {
      await markVersionDeleted(version.id, new Date().toISOString())
      setSelectedVersionId('')
      setHistoryReloadKey((current) => current + 1)
      setReloadKey((current) => current + 1)
    } finally {
      setDeletingVersionId('')
    }
  }

  useEffect(() => {
    let cancelled = false

    async function loadSchedules() {
      setLoading(true)
      setError('')

      try {
        const schedules = await getSchedules()

        const loadedItems = await Promise.all(
          schedules.map(async (schedule): Promise<ScheduleListItem> => {
            const scheduleVersions = await getScheduleVersions(schedule.id)

            return {
              schedule,
              latestVersion: scheduleVersions[0] ?? null,
              versionCount: scheduleVersions.length,
              activeVersionIds: scheduleVersions.map(version => version.id),
            }
          }),
        )

        if (!cancelled) {
          setItems(loadedItems)
        }
      } catch {
        if (!cancelled) {
          setError(
            'Não foi possível ler os cronogramas salvos neste dispositivo. Os dados não foram excluídos. Tente carregar novamente.',
          )
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void loadSchedules()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  useEffect(() => {
    if (!selectedSchedule) return

    let cancelled = false
    const scheduleId = selectedSchedule.id
    const requestedReloadKey = historyReloadKey

    async function loadHistory() {
      try {
        const result = await getScheduleVersions(scheduleId)

        if (!cancelled) {
          setHistoryResult({
            scheduleId,
            reloadKey: requestedReloadKey,
            versions: result,
            error: null,
          })
          setSelectedVersionId(current => result.some(version => version.id === current) ? current : result[0]?.id ?? '')
        }
      } catch {
        if (!cancelled) {
          setHistoryResult({
            scheduleId,
            reloadKey: requestedReloadKey,
            versions: [],
            error:
              'Não foi possível carregar as versões. Os registros não foram alterados.',
          })
        }
      }
    }

    void loadHistory()

    return () => {
      cancelled = true
    }
  }, [selectedSchedule, historyReloadKey])

  const historyResultIsCurrent =
    selectedSchedule !== null &&
    historyResult?.scheduleId === selectedSchedule.id &&
    historyResult.reloadKey === historyReloadKey

  const versions = historyResultIsCurrent ? historyResult.versions : []
  const historyLoading = selectedSchedule !== null && !historyResultIsCurrent
  const historyError = historyResultIsCurrent
    ? historyResult.error ?? ''
    : ''
  const typeOptions = historyTypeOptions(items)
  const filteredItems = filterHistory(items, query, typeFilter)

  function openDuplicate(target: DuplicateTarget) {
    setDuplicateFeedback('')
    setDuplicateTarget(target)
  }

  const duplicateDialog = duplicateTarget && <DuplicateDialog target={duplicateTarget}
    onCancel={() => {
      setDuplicateTarget(null)
      setReloadKey(value => value + 1)
      setHistoryReloadKey(value => value + 1)
    }}
    onCopied={copy => {
      setDuplicateTarget(null)
      setDuplicateFeedback(`Cronograma "${copy.name}" criado. O original foi preservado.`)
      setSelectedSchedule(null)
      setQuery('')
      setTypeFilter('')
      setReloadKey(value => value + 1)
    }} />

  const operationDialog = operation && <OperationDialog request={operation} onClose={() => setOperation(null)} />
  const selectedVersion =
    versions.find((version) => version.id === selectedVersionId) ?? null

  if (selectedSchedule) {
    return (
      <div className="page-stack">
        {duplicateDialog}
        {operationDialog}
        <div className="history-detail-toolbar">
          <button type="button" className="button history-back-button" onClick={() => setSelectedSchedule(null)}>
            ← Voltar para Meus cronogramas
          </button>
          <button type="button" className="button button-outline history-refresh-button" disabled={historyLoading || Boolean(editingVersionId) || Boolean(deletingVersionId)} onClick={() => { setEditError(''); setHistoryReloadKey(value => value + 1); setReloadKey(value => value + 1) }}>Atualizar versões</button>
        </div>

        <section className="history-header">
          <span className="history-eyebrow">DETALHES DO CRONOGRAMA</span>
          <h2>{selectedSchedule.name || 'Cronograma sem nome'}</h2>
          <p>{formatTimestamp(items.find(item => item.schedule.id === selectedSchedule.id)?.schedule.updatedAt ?? selectedSchedule.updatedAt)}</p>
          <div className="history-summary">
            <span>{versions.length} versões registradas</span>
            <span>Armazenamento local</span>
          </div>
        </section>

        {historyLoading && (
          <div className="schedule-feedback" role="status">
            Carregando histórico de versões…
          </div>
        )}

        {!historyLoading && historyError && (
          <section
            className="schedule-feedback schedule-feedback-error"
            role="alert"
          >
            <p>{historyError}</p>
            <button
              className="button button-primary"
              onClick={() => setHistoryReloadKey((value) => value + 1)}
            >
              Tentar novamente
            </button>
          </section>
        )}

        {!historyLoading && !historyError && versions.length === 0 && (
          <div className="schedule-feedback">
            Nenhuma versão foi encontrada para este cronograma.
          </div>
        )}

        {!historyLoading && !historyError && versions.length > 0 && (
          <div className="history-layout">
            <section className="history-version-panel">
              <h3>Histórico de versões</h3>
              <p className="history-panel-description">
                Selecione uma versão para consultar seu conteúdo.
              </p>

              <div className="history-version-list">
                {versions.map((version, index) => (
                  <button
                    className={`history-version-option ${
                      selectedVersionId === version.id
                        ? 'history-version-option-active'
                        : ''
                    }`}
                    key={version.id}
                    onClick={() => setSelectedVersionId(version.id)}
                    aria-pressed={selectedVersionId === version.id}
                  >
                    <span className="history-version-option-top">
                      <strong>
                        {index === 0
                          ? 'Versão mais recente'
                          : `Versão ${versions.length - index}`}
                      </strong>
                    </span>
                    <span className="history-version-date">
                      Programação: {formatDate(version.date)}
                    </span>
                    <span className="history-version-template">
                      {getTemplateLabel(version)}
                    </span>
                    <span className="history-version-description">
                      {getVersionDescription(version)}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="history-content-panel">
              <h3>Conteúdo da versão</h3>

              {selectedVersion && (
                <>
                  <div className="history-content-meta">
                    <span>
                      <strong>Data:</strong>{' '}
                      {formatDate(selectedVersion.date)}
                    </span>
                    <span>
                      <strong>Modelo:</strong>{' '}
                      {getTemplateLabel(selectedVersion)}
                    </span>

                  </div>
                  <div style={{ marginBottom: 16 }}>
                      <button
                        className="button history-open-button"
                        disabled={deletingVersionId === selectedVersion.id}
                        onClick={() => requestDeleteVersion(selectedVersion)}
                      >
                        {deletingVersionId === selectedVersion.id
                          ? 'Movendo...'
                          : 'Mover versão para a Lixeira'}
                      </button>
                    </div>

                  {selectedVersion.content.mode === 'free-text' ? (
                    <pre className="history-free-text">
                      {selectedVersion.content.text || 'Nenhum texto registrado.'}
                    </pre>
                  ) : (
                    <dl className="history-field-list">
                      {Object.entries(selectedVersion.content.values).map(
                        ([key, value]) => (
                          <div className="history-field" key={key}>
                            <dt>{getFieldLabel(selectedVersion, key)}</dt>
                            <dd>{formatValue(value)}</dd>
                          </div>
                        ),
                      )}
                    </dl>
                  )}

                  {selectedVersion.content.mode === 'visual' && Boolean(selectedVersion.content.freeTextBlocks?.length) && (
                    <section><h3>Blocos de texto livre</h3>{selectedVersion.content.freeTextBlocks?.map((fragment, index) => <pre className="history-free-text" key={index}>{fragment}</pre>)}</section>
                  )}
                  {selectedVersion.content.mode === 'visual' &&
                    selectedVersion.content.removedBlockIds.length > 0 && (
                      <p className="history-removed-note">
                        Esta versão registra{' '}
                        {selectedVersion.content.removedBlockIds.length}{' '}
                        bloco(s) removido(s).
                      </p>
                    )}
                </>
              )}
              {selectedVersion && (
                <div className="history-version-actions" style={{ marginTop: '1.5rem' }}>
                  <button
                    className="button button-primary"
                    disabled={Boolean(editingVersionId) || Boolean(deletingVersionId)}
                    onClick={() => void handleEditVersion(selectedVersion)}
                  >
                    {editingVersionId ? 'Abrindo rascunho…' : 'Editar / restaurar esta versão em novo rascunho →'}
                  </button>
                  <p className="history-panel-description">Usar esta versão como base não altera versões anteriores ou posteriores. Uma nova versão só é registrada após revisão e confirmação de alterações.</p>
                  <button type="button" className="button history-open-button" disabled={Boolean(editingVersionId) || Boolean(deletingVersionId)}
                    onClick={() => openDuplicate({ schedule: selectedSchedule, version: selectedVersion, activeVersionIds: versions.map(version => version.id) })}>
                    Duplicar cronograma…
                  </button>
                  {editError && <p className="schedule-feedback-error" role="alert">{editError}</p>}
                </div>
              )}
            </section>

          </div>
        )}

        <div className="implementation-notice">
          <span className="notice-icon">i</span>
          <div>
            <strong>Gerenciamento de versões</strong>
            <p>
              Qualquer versão pode ser movida para a Lixeira e restaurada posteriormente.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-stack">
      {duplicateDialog}
      {operationDialog}
      {duplicateFeedback && <p className="schedule-feedback" role="status">{duplicateFeedback}</p>}
      <p className="history-panel-description">Ordenado pela data da programação, da mais recente para a mais antiga, usando a última versão ativa de cada cronograma.</p>
      <div className="filter-row history-filter-row">
        <label className="schedule-search">
          <span aria-hidden="true">⌕</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar por nome, data ou modelo"
            aria-label="Buscar cronogramas"
          />
        </label>

        <label className="history-filter">
          <span>Modelo da última versão ativa</span>
          <select value={typeFilter} onChange={event => setTypeFilter(event.target.value)}>
            <option value="">Todos os tipos</option>
            {typeFilter && !typeOptions.some(option => option.value === typeFilter) && <option value={typeFilter}>Tipo sem registros ativos</option>}
            {typeOptions.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <button type="button" className="button button-outline history-refresh-button" onClick={() => setReloadKey(value => value + 1)} disabled={loading} aria-label="Atualizar cronogramas">Atualizar</button>
        <span className="subtle-count">
          {loading
            ? 'Carregando…'
            : `${filteredItems.length} de ${items.length} registros`}
        </span>
      </div>

      {loading && (
        <div className="schedule-feedback" role="status">
          Lendo os cronogramas salvos neste dispositivo…
        </div>
      )}

      {!loading && error && (
        <section
          className="schedule-feedback schedule-feedback-error"
          role="alert"
        >
          <h2>Falha ao carregar cronogramas</h2>
          <p>{error}</p>
          <button
            className="button button-primary"
            onClick={() => setReloadKey((value) => value + 1)}
          >
            Tentar novamente
          </button>
        </section>
      )}

      {!loading && !error && items.length === 0 && (
        <div className="large-empty-state">
          <span className="large-empty-icon">▤</span>
          <h2>Seu histórico começa aqui</h2>
          <p>
            Os cronogramas com versões salvas neste navegador aparecerão
            aqui. Criar um cronograma novo não apaga os registros existentes.
          </p>
          <button className="button button-primary" onClick={onCreate}>
            Criar cronograma
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && filteredItems.length === 0 && (
        <div className="schedule-feedback">
          Nenhum cronograma corresponde à busca e ao filtro. Tente outro termo ou selecione todos os tipos.
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="schedule-list">
          {filteredItems.map(({ schedule, latestVersion, versionCount, activeVersionIds }) => (
            <article className="schedule-card" key={schedule.id}>
              <div className="schedule-card-main">
                <div className="schedule-card-heading">
                  <h2>{schedule.name || 'Cronograma sem nome'}</h2>
                </div>

                <p className="schedule-card-template">
                  {getTemplateLabel(latestVersion)}
                </p>

                <div className="schedule-card-meta">
                  <span>
                    Programação: {formatDate(latestVersion?.date ?? '')}
                  </span>
                  <span>
                    {versionCount} {versionCount === 1 ? 'versão' : 'versões'}
                  </span>
                </div>

                <p className="schedule-card-updated">
                  {formatTimestamp(schedule.updatedAt)}
                </p>

                <button
                  className="button history-open-button"
                  onClick={() => { setSelectedVersionId(''); setEditError(''); setSelectedSchedule(schedule) }}
                >
                  Consultar cronograma e versões →
                </button>
                {latestVersion && <button type="button" className="button history-open-button" disabled={Boolean(deletingScheduleId)}
                  onClick={() => openDuplicate({ schedule, version: latestVersion, activeVersionIds })}>Duplicar cronograma…</button>}
                <button
                  className="button history-delete-button"
                  onClick={() => requestDeleteSchedule(schedule)}
                  disabled={deletingScheduleId === schedule.id}
                >
                  {deletingScheduleId === schedule.id
                    ? 'Excluindo…'
                    : 'Excluir cronograma e versões'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="implementation-notice">
          <span className="notice-icon">i</span>
          <div>
            <strong>Histórico de cronogramas</strong>
            <p>
              Consulte os registros e suas versões sem modificar os dados
              armazenados neste dispositivo.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
