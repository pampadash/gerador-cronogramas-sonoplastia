import { useCallback, useEffect, useState } from 'react'
import type { ScheduleRecord, ScheduleVersionRecord } from './backup/backupSchema.ts'
import {
  getSchedules,
  getScheduleVersions,
  restoreSchedule,
  restoreScheduleVersion,
  deleteScheduleAndVersions,
  deleteScheduleVersionPermanently,
} from './storage/database.ts'

interface TrashItem {
  schedule: ScheduleRecord
  versions: ScheduleVersionRecord[]
}

function formatDate(value: string): string {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Data indisponível'
  return new Intl.DateTimeFormat('pt-BR', {
    dateStyle: 'short',
    timeStyle: 'short',
  }).format(date)
}

export function TrashPage() {
  const [deletedSchedules, setDeletedSchedules] = useState<TrashItem[]>([])
  const [deletedVersions, setDeletedVersions] = useState<TrashItem[]>([])
  const [loading, setLoading] = useState(true)
  const [busyId, setBusyId] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const loadTrash = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const schedules = await getSchedules({ includeDeleted: true })
      const records = await Promise.all(
        schedules.map(async (schedule) => ({
          schedule,
          versions: await getScheduleVersions(schedule.id, {
            includeDeleted: true,
          }),
        })),
      )

      setDeletedSchedules(
        records.filter(
          (item) =>
            item.schedule.deletedAt !== null &&
            item.schedule.deletedAt !== undefined,
        ),
      )

      setDeletedVersions(
        records.filter(
          (item) =>
            item.schedule.deletedAt === null ||
            item.schedule.deletedAt === undefined,
        ).map((item) => ({
          ...item,
          versions: item.versions.filter(
            (version) =>
              version.deletedAt !== null &&
              version.deletedAt !== undefined,
          ),
        })).filter((item) => item.versions.length > 0),
      )
    } catch {
      setError('Não foi possível carregar a lixeira. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    queueMicrotask(() => {
      void loadTrash()
    })
  }, [loadTrash])

  async function handleRestoreSchedule(schedule: ScheduleRecord) {
    setBusyId(schedule.id)
    setError('')
    setFeedback('')

    try {
      await restoreSchedule(schedule.id)
      setFeedback(`Cronograma "${schedule.name}" restaurado.`)
      await loadTrash()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível restaurar o cronograma.')
    } finally {
      setBusyId('')
    }
  }

  async function handleRestoreVersion(
    version: ScheduleVersionRecord,
    scheduleName: string,
  ) {
    setBusyId(version.id)
    setError('')
    setFeedback('')

    try {
      await restoreScheduleVersion(version.id)
      setFeedback(`Versão restaurada em "${scheduleName}".`)
      await loadTrash()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível restaurar a versão.')
    } finally {
      setBusyId('')
    }
  }

  async function handleDeleteSchedulePermanently(schedule: ScheduleRecord) {
    const confirmed = window.confirm(
      `Excluir permanentemente "${schedule.name}" e todas as suas versoes? Esta acao nao pode ser desfeita.`,
    )
    if (!confirmed) return

    const operationId = `delete:schedule:${schedule.id}`
    setBusyId(operationId)
    setError('')
    setFeedback('')

    try {
      await deleteScheduleAndVersions(schedule.id)
      setFeedback(`Cronograma "${schedule.name}" e suas versoes foram excluidos permanentemente.`)
      await loadTrash()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Nao foi possivel excluir o cronograma permanentemente.')
    } finally {
      setBusyId('')
    }
  }

  async function handleDeleteVersionPermanently(
    version: ScheduleVersionRecord,
    scheduleName: string,
  ) {
    const confirmed = window.confirm(
      `Excluir permanentemente a versao de ${version.date || 'data nao informada'} do cronograma "${scheduleName}"? Esta acao nao pode ser desfeita.`,
    )
    if (!confirmed) return

    const operationId = `delete:version:${version.id}`
    setBusyId(operationId)
    setError('')
    setFeedback('')

    try {
      await deleteScheduleVersionPermanently(version.id)
      setFeedback(`Versao de "${scheduleName}" excluida permanentemente.`)
      await loadTrash()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Nao foi possivel excluir a versao permanentemente.')
    } finally {
      setBusyId('')
    }
  }
  return (
    <div className="page-stack">
      {feedback && <div className="schedule-feedback">{feedback}</div>}
      {error && (
        <div className="schedule-feedback schedule-feedback-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="schedule-feedback">Carregando lixeira...</div>
      ) : (
        <>
          <section className="history-header">
            <span className="history-eyebrow">ITENS REMOVIDOS</span>
            <h2>Lixeira</h2>
            <p>
              Cronogramas e versões removidos ficam armazenados aqui até
              serem restaurados ou excluídos permanentemente.
            </p>
            <div className="history-summary">
              <span>{deletedSchedules.length} cronogramas</span>
              <span>
                {deletedVersions.reduce(
                  (total, item) => total + item.versions.length,
                  0,
                )} versões individuais
              </span>
            </div>
          </section>

          <section className="page-stack">
            <div>
              <h2>Cronogramas excluídos</h2>
              <p className="history-panel-description">
                Restaurar um cronograma recupera suas versões preservadas.
              </p>
            </div>

            {deletedSchedules.length === 0 ? (
              <div className="large-empty-state">
                <h2>Nenhum cronograma excluído</h2>
                <p>Os cronogramas removidos aparecerão aqui.</p>
              </div>
            ) : (
              <div className="schedule-list">
                {deletedSchedules.map(({ schedule, versions }) => (
                  <article className="schedule-card" key={schedule.id}>
                    <div className="schedule-card-main">
                      <div className="schedule-card-heading">
                        <h2>{schedule.name}</h2>
                        <span className="schedule-status">Na lixeira</span>
                      </div>
                      <p className="schedule-card-template">
                        Excluído em {formatDate(schedule.deletedAt ?? '')}
                      </p>
                      <div className="schedule-card-meta">
                        <span>{versions.length} versões preservadas</span>
                      </div>
                      {versions.length > 0 && (
                        <div className="history-version-list" style={{ marginTop: 14 }}>
                          {versions.map((version) => (
                            <div className="history-version-option" key={version.id}>
                              <strong>
                                {version.date || 'Data não informada'}
                              </strong>
                              <span className="history-version-description">
                                {version.status === 'finalized' ? 'Finalizada' : 'Rascunho'}
                                {version.deletedAt ? ' · Excluída individualmente' : ' · Preservada'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        className="button history-open-button"
                        disabled={busyId === schedule.id}
                        onClick={() => void handleRestoreSchedule(schedule)}
                      >
                        {busyId === schedule.id ? 'Restaurando...' : 'Restaurar cronograma'}
                      </button>
                      <button
                        className="button history-open-button"
                        disabled={busyId === schedule.id || busyId === `delete:schedule:${schedule.id}`}
                        onClick={() => void handleDeleteSchedulePermanently(schedule)}
                      >
                        {busyId === `delete:schedule:${schedule.id}` ? 'Excluindo...' : 'Excluir permanentemente'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="page-stack">
            <div>
              <h2>Versões excluídas individualmente</h2>
              <p className="history-panel-description">
                Restaure somente as versões desejadas. O cronograma
                correspondente permanece ativo.
              </p>
            </div>

            {deletedVersions.length === 0 ? (
              <div className="large-empty-state">
                <h2>Nenhuma versão excluída</h2>
                <p>As versões removidas individualmente aparecerão aqui.</p>
              </div>
            ) : (
              <div className="schedule-list">
                {deletedVersions.map(({ schedule, versions }) => (
                  <article className="schedule-card" key={schedule.id}>
                    <div className="schedule-card-main">
                      <h2>{schedule.name}</h2>
                      <div className="history-version-list" style={{ marginTop: 12 }}>
                        {versions.map((version) => (
                          <div className="history-version-option" key={version.id}>
                            <div className="history-version-option-top">
                              <strong>{version.date || 'Data não informada'}</strong>
                              <span className="schedule-status">Na lixeira</span>
                            </div>
                            <span className="history-version-description">
                              {version.status === 'finalized' ? 'Finalizada' : 'Rascunho'}
                              {' · Excluída em '}
                              {formatDate(version.deletedAt ?? '')}
                            </span>
                            <button
                              className="button history-open-button"
                              disabled={busyId === version.id}
                              onClick={() => void handleRestoreVersion(version, schedule.name)}
                            >
                              {busyId === version.id ? 'Restaurando...' : 'Restaurar versão'}
                            </button>
                            <button
                              className="button history-open-button"
                              disabled={busyId === version.id || busyId === `delete:version:${version.id}`}
                              onClick={() => void handleDeleteVersionPermanently(version, schedule.name)}
                            >
                              {busyId === `delete:version:${version.id}` ? 'Excluindo...' : 'Excluir permanentemente'}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  )
}
