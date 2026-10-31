import { useEffect, useState } from 'react'
import type {
  ScheduleRecord,
  ScheduleVersionRecord,
} from './backup/backupSchema.ts'
import {
  markScheduleDeleted,
  markVersionDeleted,
  getScheduleVersions,
  getSchedules,
} from './storage/database.ts'
import { officialTemplates } from './templates/officialTemplates.ts'

interface ScheduleListItem {
  schedule: ScheduleRecord
  latestVersion: ScheduleVersionRecord | null
  versionCount: number
}

interface SchedulesPageProps {
  onCreate: () => void
}

function formatDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  if (match) {
    return `${match[3]}/${match[2]}/${match[1]}`
  }

  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) {
    return value
  }

  return 'Data não informada'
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
    const template =
      officialTemplates[
        version.content.templateId as keyof typeof officialTemplates
      ]

    const block = template?.blocks.find((item) => item.id === key)
    if (block) return block.title
  }

  return key
    .split('-')
    .map((part) => part.charAt(0).toLocaleUpperCase('pt-BR') + part.slice(1))
    .join(' ')
}

function getTemplateLabel(version: ScheduleVersionRecord | null): string {
  if (!version) return 'Sem versão registrada'
  if (version.content.mode === 'free-text') return 'Texto livre'

  switch (version.content.templateId) {
    case 'saturday':
      return 'Culto de sábado'
    case 'sunday':
      return 'Culto de domingo'
    default:
      return 'Modelo desconhecido'
  }
}

function getStatusLabel(version: ScheduleVersionRecord | null): string {
  if (!version) return 'Sem versão'
  return version.status === 'finalized' ? 'Finalizado' : 'Rascunho'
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

export function SchedulesPage({ onCreate }: SchedulesPageProps) {
  const [items, setItems] = useState<ScheduleListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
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
  const handleDeleteSchedule = async (schedule: ScheduleRecord) => {
    const confirmed = window.confirm(
      `Mover o cronograma "${schedule.name}" para a lixeira? Suas versões serão preservadas e poderão ser restauradas.`,
    )

    if (!confirmed) return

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
    } catch (error) {
      console.error('Erro ao excluir cronograma:', error)
      window.alert(
        'Não foi possível excluir o cronograma e suas versões. Tente novamente.',
      )
    } finally {
      setDeletingScheduleId('')
    }
  }
  const [deletingScheduleId, setDeletingScheduleId] = useState('')
  const [deletingVersionId, setDeletingVersionId] = useState('')

  async function handleDeleteVersion(version: ScheduleVersionRecord) {
    if (version.status !== 'draft') return

    const confirmed = window.confirm(
      `Mover esta versão de "${selectedSchedule?.name ?? 'cronograma'}" para a Lixeira?`,
    )

    if (!confirmed) return

    setDeletingVersionId(version.id)

    try {
      await markVersionDeleted(version.id, new Date().toISOString())
      setSelectedVersionId('')
      setHistoryReloadKey((current) => current + 1)
      setReloadKey((current) => current + 1)
    } catch (error) {
      console.error('Erro ao mover versão para a Lixeira:', error)
      window.alert(
        'Não foi possível mover a versão para a Lixeira. Tente novamente.',
      )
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
          setSelectedVersionId(result[0]?.id ?? '')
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
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR')

  const filteredItems = items.filter(({ schedule, latestVersion }) => {
    const searchable = [
      schedule.name,
      latestVersion?.date ?? '',
      getTemplateLabel(latestVersion),
      getStatusLabel(latestVersion),
    ]
      .join(' ')
      .toLocaleLowerCase('pt-BR')

    return searchable.includes(normalizedQuery)
  })

  const selectedVersion =
    versions.find((version) => version.id === selectedVersionId) ?? null

  if (selectedSchedule) {
    return (
      <div className="page-stack">
        <button
          className="button history-back-button"
          onClick={() => setSelectedSchedule(null)}
        >
          ← Voltar para Meus cronogramas
        </button>

        <section className="history-header">
          <span className="history-eyebrow">DETALHES DO CRONOGRAMA</span>
          <h2>{selectedSchedule.name || 'Cronograma sem nome'}</h2>
          <p>{formatTimestamp(selectedSchedule.updatedAt)}</p>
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
                      <span
                        className={`schedule-status ${
                          version.status === 'finalized'
                            ? 'schedule-status-finalized'
                            : ''
                        }`}
                      >
                        {getStatusLabel(version)}
                      </span>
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
                    <span>
                      <strong>Estado:</strong>{' '}
                      {getStatusLabel(selectedVersion)}
                    </span>
                    {selectedVersion.finalizedAt && (
                      <span>
                        <strong>Finalizado em:</strong>{' '}
                        {formatTimestamp(selectedVersion.finalizedAt)}
                      </span>
                    )}
                  </div>

                  {selectedVersion.status === 'draft' && (
                    <div style={{ marginBottom: 16 }}>
                      <button
                        className="button history-open-button"
                        disabled={deletingVersionId === selectedVersion.id}
                        onClick={() => void handleDeleteVersion(selectedVersion)}
                      >
                        {deletingVersionId === selectedVersion.id
                          ? 'Movendo...'
                          : 'Mover versão para a Lixeira'}
                      </button>
                    </div>
                  )}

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
            </section>
          </div>
        )}

        <div className="implementation-notice">
          <span className="notice-icon">i</span>
          <div>
            <strong>Gerenciamento de versões</strong>
            <p>
              Versões em rascunho podem ser movidas para a Lixeira.
              Versões finalizadas permanecem protegidas.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page-stack">
      <div className="filter-row">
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
            Os cronogramas salvos automaticamente neste navegador aparecerão
            aqui. Criar um cronograma novo não apaga os registros existentes.
          </p>
          <button className="button button-primary" onClick={onCreate}>
            Criar cronograma
          </button>
        </div>
      )}

      {!loading && !error && items.length > 0 && filteredItems.length === 0 && (
        <div className="schedule-feedback">
          Nenhum cronograma corresponde à busca. Tente outro termo.
        </div>
      )}

      {!loading && !error && filteredItems.length > 0 && (
        <div className="schedule-list">
          {filteredItems.map(({ schedule, latestVersion, versionCount }) => (
            <article className="schedule-card" key={schedule.id}>
              <div className="schedule-card-main">
                <div className="schedule-card-heading">
                  <h2>{schedule.name || 'Cronograma sem nome'}</h2>
                  <span
                    className={`schedule-status ${
                      latestVersion?.status === 'finalized'
                        ? 'schedule-status-finalized'
                        : ''
                    }`}
                  >
                    {getStatusLabel(latestVersion)}
                  </span>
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
                  onClick={() => setSelectedSchedule(schedule)}
                >
                  Consultar cronograma e versões →
                </button>
                <button
                  className="button history-delete-button"
                  onClick={() => void handleDeleteSchedule(schedule)}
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