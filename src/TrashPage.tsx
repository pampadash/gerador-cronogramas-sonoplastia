import { useCallback, useEffect, useState } from 'react'
import type { ScheduleRecord, ScheduleVersionRecord } from './backup/backupSchema.ts'
import { OperationDialog, type OperationRequest } from './OperationDialog.tsx'
import {
  getTrashContents,
  trashPurgeTarget,
  purgeTrashSelection,
  type TrashPurgeMode,
  type TrashSelection,
  restoreSchedule,
  restoreScheduleVersion,
  deleteScheduleAndVersions,
  type TrashRecord as TrashItem,
} from './storage/database.ts'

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
  const [operation, setOperation] = useState<OperationRequest | null>(null)
  const [mode, setMode] = useState<TrashPurgeMode>('selected')
  const [selectedSchedules, setSelectedSchedules] = useState<string[]>([])
  const [selectedVersions, setSelectedVersions] = useState<string[]>([])
  const selection: TrashSelection = {
    mode,
    schedules: deletedSchedules.filter(item => mode === 'all' || mode === 'schedules' || mode === 'selected' && selectedSchedules.includes(item.schedule.id)).map(trashPurgeTarget),
    versions: deletedVersions.map(item => ({ ...item, versions: item.versions.filter(version => mode === 'all' || mode === 'versions' || mode === 'selected' && selectedVersions.includes(version.id)) })).filter(item => item.versions.length > 0).map(trashPurgeTarget),
  }
  const selectedVersionCount = [...selection.schedules, ...selection.versions].reduce((sum, item) => sum + item.versions.length, 0)
  const toggle = (ids: string[], id: string, checked: boolean) => checked ? [...ids.filter(value => value !== id), id] : ids.filter(value => value !== id)

  const loadTrash = useCallback(async () => {
    setLoading(true)
    setError('')
    setMode('selected')
    setSelectedSchedules([])
    setSelectedVersions([])

    try {
      const result = await getTrashContents()
      setDeletedSchedules(result.deletedSchedules)
      setDeletedVersions(result.deletedVersions)
    } catch {
      setDeletedSchedules([])
      setDeletedVersions([])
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
    } finally {
      setBusyId('')
    }
  }

  function requestRestoreSchedule(schedule: ScheduleRecord) {
    setOperation({ title: 'Restaurar cronograma?', description: `Restaurar "${schedule.name}" e suas versões preservadas? As versões excluídas individualmente continuam na lixeira.`, confirmLabel: 'Restaurar cronograma', onConfirm: () => handleRestoreSchedule(schedule) })
  }
  function requestRestoreVersion(version: ScheduleVersionRecord, scheduleName: string) {
    setOperation({ title: 'Restaurar versão?', description: `Esta versão de "${scheduleName}" voltará ao histórico ativo, se houver uma vaga disponível.`, confirmLabel: 'Restaurar versão', onConfirm: () => handleRestoreVersion(version, scheduleName) })
  }
  function requestDeleteSchedulePermanently(item: TrashItem) {
    const expected = trashPurgeTarget(item)
    setOperation({ title: 'Excluir cronograma permanentemente?', description: `Excluir "${item.schedule.name}" e suas ${item.versions.length} versão(ões). Os rascunhos editáveis serão preservados.`, confirmLabel: 'Excluir permanentemente', destructive: true,
      onConfirm: async () => {
        setBusyId(`delete:schedule:${item.schedule.id}`)
        setError(''); setFeedback('')
        try {
          await deleteScheduleAndVersions(item.schedule.id, expected)
          setFeedback(`Cronograma "${item.schedule.name}" e suas versões excluídos permanentemente.`)
          await loadTrash()
        } finally { setBusyId('') }
      } })
  }
  function requestPurge(target: TrashSelection, title: string) {
    if (busyId || loading || error) return
    const versionCount = [...target.schedules, ...target.versions].reduce((sum, item) => sum + item.versions.length, 0)
    if (!target.schedules.length && !versionCount) return
    const individualCount = target.versions.reduce((sum, item) => sum + item.versions.length, 0)
    const names = [...target.schedules.map(item => deletedSchedules.find(record => record.schedule.id === item.scheduleId)?.schedule.name ?? item.scheduleId),
      ...target.versions.flatMap(item => item.versions.map(version => {
        const record = deletedVersions.find(group => group.schedule.id === item.scheduleId)
        const detail = record?.versions.find(candidate => candidate.id === version.id)
        return `${record?.schedule.name ?? item.scheduleId} — ${detail?.date ?? version.id}, criada em ${formatDate(detail?.createdAt ?? '')}`
      }))]
    setOperation({ title, description: `Excluir definitivamente ${target.schedules.length} cronograma(s) e ${versionCount} versão(ões), incluindo ${individualCount} versão(ões) individual(is). Itens: ${names.join('; ')}. Os cronogramas ativos, suas demais versões e os rascunhos serão preservados.`, confirmLabel: 'Excluir definitivamente', destructive: true,
      onConfirm: async () => {
        setBusyId('purge-trash')
        setError(''); setFeedback('')
        try {
          const result = await purgeTrashSelection(target)
          setFeedback(`${result.schedules} cronograma(s) e ${result.versions} versão(ões) excluídos permanentemente. Os demais registros foram preservados.`)
          await loadTrash()
        } finally { setBusyId('') }
      } })
  }
  function requestDeleteVersionPermanently(item: TrashItem, version: ScheduleVersionRecord) {
    requestPurge({ mode: 'selected', schedules: [], versions: [trashPurgeTarget({ schedule: item.schedule, versions: [version] })] }, 'Excluir versão permanentemente?')
  }

  return (
    <div className="page-stack">
      {operation && <OperationDialog request={operation} onClose={() => setOperation(null)} />}
      {feedback && <div className="schedule-feedback" role="status">{feedback}</div>}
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
              Cronogramas e versões excluídos podem ser restaurados ou eliminados permanentemente. Nenhum item é removido automaticamente.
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
            <div className="operation-actions">
              <button type="button" className="button button-outline history-refresh-button" disabled={Boolean(busyId)} onClick={() => void loadTrash()}>Atualizar lixeira</button>
            </div>
            <fieldset className="trash-selection" disabled={Boolean(busyId) || Boolean(error)}>
              <legend>O que deseja excluir definitivamente?</legend>
              {([
                ['selected', 'Selecionar itens manualmente'],
                ['schedules', 'Todos os cronogramas excluídos'],
                ['versions', 'Todas as versões excluídas individualmente'],
                ['all', 'Tudo da lixeira'],
              ] as const).map(([value, label]) => <label key={value}><input type="radio" name="trash-purge-mode" checked={mode === value} onChange={() => { setMode(value); setSelectedSchedules([]); setSelectedVersions([]) }} />{label}</label>)}
              <p role="status">{selection.schedules.length} cronograma(s) e {selectedVersionCount} versão(ões) selecionados.</p>
              <div className="operation-actions">
                <button type="button" className="button operation-danger" disabled={!selection.schedules.length && selectedVersionCount === 0} onClick={() => requestPurge(selection, 'Confirmar exclusão definitiva?')}>Excluir selecionados definitivamente</button>
              </div>
            </fieldset>
            <p className="history-panel-description">Excluir um cronograma elimina todas as suas versões. Excluir uma versão individual mantém seu cronograma ativo, mesmo que ele fique sem versões.</p>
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
                {deletedSchedules.map((item) => {
                  const { schedule, versions } = item
                  return (
                  <article className="schedule-card" key={schedule.id}>
                    <div className="schedule-card-main">
                      <div className="schedule-card-heading">
                        <h2>{schedule.name}</h2>
                        <span className="schedule-status">Na lixeira</span>
                      </div>
                      <label className="trash-item-check"><input type="checkbox" disabled={mode !== 'selected' || Boolean(busyId)} checked={selection.schedules.some(target => target.scheduleId === schedule.id)} onChange={event => setSelectedSchedules(previous => toggle(previous, schedule.id, event.target.checked))} />Selecionar cronograma e todas as versões</label>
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
                                {version.deletedAt ? ' · Excluída individualmente' : ' · Preservada'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                      <button
                        className="button history-open-button"
                        disabled={Boolean(busyId)}
                        onClick={() => requestRestoreSchedule(schedule)}
                      >
                        {busyId === schedule.id ? 'Restaurando...' : 'Restaurar cronograma'}
                      </button>
                      <button
                        className="button history-open-button"
                        disabled={Boolean(busyId)}
                        onClick={() => requestDeleteSchedulePermanently(item)}
                      >
                        {busyId === `delete:schedule:${schedule.id}` ? 'Excluindo...' : 'Excluir permanentemente'}
                      </button>
                    </div>
                  </article>
                  )
                })}
              </div>
            )}
          </section>

          <section className="page-stack">
            <div>
              <h2>Versões excluídas individualmente</h2>
              <p className="history-panel-description">
                Restaure ou exclua definitivamente as versões desejadas. O cronograma correspondente permanece ativo.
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
                              {' · Excluída em '}
                              {formatDate(version.deletedAt ?? '')}
                            </span>
                            <span className="history-version-description">Criada em {formatDate(version.createdAt)}</span>
                            <label className="trash-item-check"><input type="checkbox" disabled={mode !== 'selected' || Boolean(busyId)} checked={selection.versions.some(target => target.versions.some(candidate => candidate.id === version.id))} onChange={event => setSelectedVersions(previous => toggle(previous, version.id, event.target.checked))} />Selecionar versão</label>
                            <button
                              className="button history-open-button"
                              disabled={Boolean(busyId)}
                              onClick={() => requestRestoreVersion(version, schedule.name)}
                            >
                              {busyId === version.id ? 'Restaurando...' : 'Restaurar versão'}
                            </button>
                            <button type="button" className="button operation-danger" disabled={Boolean(busyId)} onClick={() => requestDeleteVersionPermanently({ schedule, versions }, version)}>Excluir versão permanentemente</button>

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
