import { useRef, useState } from 'react'
import {
  BACKUP_COLLECTIONS,
  analyzeBackupJson,
  type BackupAnalysis,
  type BackupCollection,
} from './backup/analyzeBackup.ts'
import {
  backupConflictKey,
  prepareBackupResolution,
  type BackupConflictChoice,
  type BackupConflictChoices,
} from './backup/resolveBackupConflicts.ts'

const collectionLabels: Record<BackupCollection, string> = {
  schedules: 'Cronogramas',
  versions: 'Versões',
  customTemplates: 'Modelos personalizados',
  drafts: 'Rascunhos editáveis',
}

/** Análise e decisões 05.05: nenhuma operação de importação ou gravação. */
export function BackupAnalysisPanel() {
  const [analysis, setAnalysis] = useState<BackupAnalysis | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const [choices, setChoices] = useState<BackupConflictChoices>({})
  const [confirmed, setConfirmed] = useState(false)
  const inProgress = useRef(false)

  function choose(key: string, choice: BackupConflictChoice) {
    setChoices(previous => ({ ...previous, [key]: choice }))
    setConfirmed(false)
  }

  async function analyzeSelectedFile(file: File | undefined) {
    if (!file || inProgress.current) return
    inProgress.current = true
    setAnalyzing(true)
    setAnalysis(null)
    setChoices({})
    setConfirmed(false)
    setError('')
    try {
      const result = await analyzeBackupJson(await file.text())
      setAnalysis(result)
    } catch (cause) {
      setError(cause instanceof Error
        ? `Não foi possível analisar o backup: ${cause.message}`
        : 'Não foi possível analisar o arquivo. Nenhum dado local foi alterado.')
    } finally {
      inProgress.current = false
      setAnalyzing(false)
    }
  }

  const resolution = analysis ? prepareBackupResolution(analysis, choices) : null

  return (
    <div className="backup-analysis-panel">
      <h3>Analisar backup JSON</h3>
      <p>Selecione um arquivo para conferir itens novos, idênticos e conflitantes. A análise é local e somente de leitura: nada será importado, substituído ou enviado à internet.</p>
      <label htmlFor="backup-analysis-file">Arquivo de backup JSON</label>
      <input
        id="backup-analysis-file"
        type="file"
        accept=".json,application/json"
        disabled={analyzing}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0]
          event.currentTarget.value = ''
          void analyzeSelectedFile(file)
        }}
      />
      {analyzing && <p role="status">Analisando arquivo e dados locais…</p>}
      {error && <p role="alert" className="editor-error">{error}</p>}
      {analysis && (
        <div className="backup-analysis-results">
          <p role="status">Análise concluída. Schema original {analysis.sourceSchemaVersion}, normalizado para 5. Nenhum dado local foi alterado.</p>
          <ul aria-label="Resumo da análise do backup">
            {BACKUP_COLLECTIONS.map(collection => {
              const count = analysis.counts[collection]
              return (
                <li key={collection}>
                  {collectionLabels[collection]} — novos: {count.new}; idênticos: {count.identical}; conflitos: {count.conflict}; total: {count.total}.
                </li>
              )
            })}
          </ul>
          {analysis.conflicts.length > 0 ? (
            <section aria-label="Resolução manual de conflitos">
              <h4>Revisão manual de conflitos</h4>
              <p>Sem uma escolha explícita, o registro local continua protegido. Revise cada conflito para preparar uma decisão; a importação ainda não está disponível.</p>
              <p role="status">Decisões explícitas: {resolution?.reviewed ?? 0} de {resolution?.total ?? 0}; pendentes: {resolution?.unresolved ?? 0}.</p>
              {analysis.conflicts.map((item, index) => {
                const key = backupConflictKey(item)
                return (
                  <fieldset key={key} className="backup-conflict-review">
                    <legend>{collectionLabels[item.collection]} — ID: {item.id}</legend>
                    <details>
                      <summary>Comparar campos diferentes ({item.differenceCount ?? 0})</summary>
                      <ul>
                        {(item.differences ?? []).map(diff => (
                          <li key={diff.field}>
                            <strong>Campo: {diff.field}</strong>
                            <div>Local: <code>{diff.local}</code></div>
                            <div>Backup: <code>{diff.backup}</code></div>
                          </li>
                        ))}
                      </ul>
                      {(item.differenceCount ?? 0) > (item.differences?.length ?? 0) &&
                        <p>Outros campos diferem; prévia limitada por segurança e legibilidade.</p>}
                    </details>
                    <label>
                      <input type="radio" name={`backup-choice-${index}`} checked={choices[key] === 'local'} onChange={() => choose(key, 'local')} />
                      Manter local
                    </label>
                    <label>
                      <input type="radio" name={`backup-choice-${index}`} checked={choices[key] === 'backup'} onChange={() => choose(key, 'backup')} />
                      Usar backup (somente decisão futura)
                    </label>
                  </fieldset>
                )
              })}
              <button type="button" className="button button-primary" disabled={!resolution?.ready} onClick={() => setConfirmed(true)}>
                Conferir decisões da prévia
              </button>
              {confirmed && resolution?.ready && (
                <p role="status">Prévia de decisões concluída: manter local {resolution.keepLocal}; usar backup {resolution.useBackup}. Nenhum dado foi alterado ou importado. Uma futura importação exigirá nova validação e confirmação.</p>
              )}
            </section>
          ) : (
            <p>Nenhum conflito identificado. Nenhuma importação foi preparada.</p>
          )}
          <p>Esta prévia não reserva os dados. Antes de qualquer importação futura será necessária nova validação, resolução manual e confirmação explícita.</p>
        </div>
      )}
    </div>
  )
}
