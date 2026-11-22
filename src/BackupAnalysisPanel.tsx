import { useRef, useState } from 'react'
import {
  BACKUP_COLLECTIONS,
  analyzeBackupJson,
  type BackupAnalysis,
  type BackupCollection,
} from './backup/analyzeBackup.ts'

const collectionLabels: Record<BackupCollection, string> = {
  schedules: 'Cronogramas',
  versions: 'Versões',
  customTemplates: 'Modelos personalizados',
  drafts: 'Rascunhos editáveis',
}

/** Previa da 05.04: nenhum botao aplica ou modifica dados. */
export function BackupAnalysisPanel() {
  const [analysis, setAnalysis] = useState<BackupAnalysis | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState('')
  const inProgress = useRef(false)

  async function analyzeSelectedFile(file: File | undefined) {
    if (!file || inProgress.current) return
    inProgress.current = true
    setAnalyzing(true)
    setAnalysis(null)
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
          {analysis.conflicts.length > 0 && (
            <details>
              <summary>Identificadores em conflito ({analysis.conflicts.length})</summary>
              <ul>
                {analysis.conflicts.slice(0, 20).map(item => (
                  <li key={`${item.collection}:${item.id}`}>
                    {collectionLabels[item.collection]} — ID: {item.id}
                  </li>
                ))}
              </ul>
              {analysis.conflicts.length > 20 && <p>Mais {analysis.conflicts.length - 20} conflitos não exibidos nesta prévia.</p>}
            </details>
          )}
          <p>Esta prévia não reserva os dados. Antes de qualquer importação futura será necessária nova validação, resolução manual e confirmação explícita.</p>
        </div>
      )}
    </div>
  )
}