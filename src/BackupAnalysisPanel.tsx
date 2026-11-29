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
import { importBackupJson, MAX_BACKUP_JSON_BYTES, BackupImportError } from './backup/importBackup.ts'
import { analyzeEncryptedBackupText } from './backup/importEncryptedBackup.ts'
import { encryptedBackupLimits } from './backup/crypto.ts'

const collectionLabels: Record<BackupCollection, string> = {
  schedules: 'Cronogramas',
  versions: 'Versões',
  customTemplates: 'Modelos personalizados',
  drafts: 'Rascunhos editáveis',
}

/** 05.06: importar exige revisão, escolhas individuais e confirmação independente. */
export function BackupAnalysisPanel() {
  const [analysis, setAnalysis] = useState<BackupAnalysis | null>(null)
  const [fileText, setFileText] = useState<string | null>(null)
  const [importKind, setImportKind] = useState<'json' | 'encrypted'>('json')
  const [encryptedFile, setEncryptedFile] = useState<File | null>(null)
  const [jsonFileName, setJsonFileName] = useState('')
  const [importPassword, setImportPassword] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [importing, setImporting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [choices, setChoices] = useState<BackupConflictChoices>({})
  const [confirmed, setConfirmed] = useState(false)
  const [acknowledged, setAcknowledged] = useState(false)
  const inProgress = useRef(false)

  function choose(key: string, choice: BackupConflictChoice) {
    setChoices(previous => ({ ...previous, [key]: choice }))
    setConfirmed(false)
    setAcknowledged(false)
  }

  async function analyzeSelectedFile(file: File | undefined) {
    if (!file || inProgress.current) return
    inProgress.current = true
    setAnalyzing(true)
    setImportKind('json')
    setEncryptedFile(null)
    setImportPassword('')
    setAnalysis(null)
    setFileText(null)
    setChoices({})
    setConfirmed(false)
    setAcknowledged(false)
    setError('')
    setSuccess('')
    try {
      if (file.size > MAX_BACKUP_JSON_BYTES) {
        throw new BackupImportError('FILE_TOO_LARGE', 'O arquivo excede o limite de 16 MiB para backup JSON.')
      }
      const text = await file.text()
      // Confere o tamanho real também para codificações e conteúdo não ASCII.
      if (new TextEncoder().encode(text).byteLength > MAX_BACKUP_JSON_BYTES) {
        throw new BackupImportError('FILE_TOO_LARGE', 'O arquivo excede o limite de 16 MiB para backup JSON.')
      }
      const result = await analyzeBackupJson(text)
      setFileText(text)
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


  function chooseEncryptedFile(file: File | undefined) {
    if (inProgress.current) return
    setJsonFileName('')
    setAnalysis(null)
    setFileText(null)
    setChoices({})
    setConfirmed(false)
    setAcknowledged(false)
    setError('')
    setSuccess('')
    setImportPassword('')
    setImportKind('encrypted')
    if (file && file.size > encryptedBackupLimits.maximumEnvelopeBytes) {
      setEncryptedFile(null)
      setError('O envelope criptografado excede o limite de 24 MiB. Nenhum dado local foi alterado.')
      return
    }
    setEncryptedFile(file ?? null)
  }

  async function handleAnalyzeEncrypted() {
    if (!encryptedFile || inProgress.current || importPassword.length < 12 || importPassword.length > 1024) return
    inProgress.current = true
    setAnalyzing(true)
    setAnalysis(null)
    setFileText(null)
    setChoices({})
    setConfirmed(false)
    setAcknowledged(false)
    setError('')
    setSuccess('')
    // A senha é apagada imediatamente do estado React; não é armazenada em disco.
    const password = importPassword
    setImportPassword('')
    try {
      if (encryptedFile.size > encryptedBackupLimits.maximumEnvelopeBytes) {
        throw new Error('O envelope criptografado excede 24 MiB.')
      }
      const { json, analysis: preview } = await analyzeEncryptedBackupText(await encryptedFile.text(), password)
      setFileText(json)
      setAnalysis(preview)
      setImportKind('encrypted')
      setEncryptedFile(null)
    } catch (cause) {
      setError(cause instanceof Error
        ? `Não foi possível descriptografar e analisar o backup: ${cause.message}`
        : 'Não foi possível abrir o backup protegido. Nenhum dado local foi alterado.')
    } finally {
      inProgress.current = false
      setAnalyzing(false)
    }
  }

  const resolution = analysis ? prepareBackupResolution(analysis, choices) : null

  async function handleImport() {
    if (!analysis || fileText === null || !resolution?.ready || !confirmed || !acknowledged || inProgress.current) return
    inProgress.current = true
    setImporting(true)
    setError('')
    setSuccess('')
    try {
      const result = await importBackupJson(fileText, analysis, choices, true)
      setSuccess(`Importação confirmada: ${result.added} novos, ${result.replaced} substituídos por escolha explícita, ${result.keptLocal} locais preservados e ${result.identical} idênticos. Todas as alterações foram concluídas na mesma transação.`)
      setJsonFileName('')
      setEncryptedFile(null)
      setImportPassword('')
      setAnalysis(null)
      setFileText(null)
      setChoices({})
      setConfirmed(false)
      setAcknowledged(false)
    } catch (cause) {
      setError(cause instanceof Error
        ? `Importação cancelada sem alterações parciais: ${cause.message}`
        : 'Não foi possível importar. Nenhuma alteração parcial foi aplicada.')
      if (cause instanceof BackupImportError && cause.code === 'STALE') {
        setEncryptedFile(null)
        setImportPassword('')
        setAnalysis(null)
        setFileText(null)
        setChoices({})
        setConfirmed(false)
        setAcknowledged(false)
      }
    } finally {
      inProgress.current = false
      setImporting(false)
    }
  }

  return (
    <div className="backup-analysis-panel cr16-import-workspace">
      <h3>Analisar e importar backups</h3>
      <p className="cr16-import-intro">Selecione um backup JSON para conferir itens novos, idênticos e conflitantes. A análise é local; a importação só acontece depois de revisar escolhas e confirmar explicitamente.</p>
      <label className="backup-file-picker cr16-import-file-json">
        <span className="backup-file-picker-label">Arquivo de backup JSON</span>
        <span className="backup-file-picker-row">
          <span className="backup-file-picker-button" aria-hidden="true">Selecionar arquivo JSON</span>
          <span className="backup-file-picker-name" aria-live="polite">{jsonFileName || 'Nenhum arquivo selecionado'}</span>
        </span>
        <input
          id="backup-analysis-file"
          className="backup-file-picker-input"
          aria-label="Arquivo de backup JSON"
          type="file"
          accept=".json,application/json"
          disabled={analyzing || importing}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            setJsonFileName(file?.name ?? '')
            void analyzeSelectedFile(file)
          }}
        />
      </label>
      <p className="cr16-import-footnote">Limite de backup JSON comum: 16 MiB. A análise não grava registros.</p>
      <fieldset className="backup-conflict-review cr16-import-protected">
        <legend>Importação de backup criptografado (05.08)</legend>
        <p className="cr16-import-intro">Selecione o arquivo protegido exportado pelo CRONOSSOM e informe a senha. A descriptografia ocorre apenas neste dispositivo. Sem a senha original, o conteúdo não pode ser recuperado.</p>
        <label className="backup-file-picker cr16-import-file-protected">
          <span className="backup-file-picker-label">Arquivo de backup criptografado</span>
          <span className="backup-file-picker-row">
            <span className="backup-file-picker-button" aria-hidden="true">Selecionar arquivo protegido</span>
            <span className="backup-file-picker-name" aria-live="polite">{encryptedFile?.name ?? 'Nenhum arquivo selecionado'}</span>
          </span>
          <input
            id="backup-encrypted-import-file"
            className="backup-file-picker-input"
            aria-label="Arquivo de backup criptografado"
            type="file"
            accept=".json,application/json"
            disabled={analyzing || importing}
            onChange={event => {
              const file = event.currentTarget.files?.[0]
              event.currentTarget.value = ''
              chooseEncryptedFile(file)
            }}
          />
        </label>
        <label htmlFor="backup-encrypted-import-password">Senha para importar backup criptografado</label>
        <input
          id="backup-encrypted-import-password"
          type="password"
          autoComplete="off"
          minLength={12}
          maxLength={1024}
          value={importPassword}
          disabled={analyzing || importing || !encryptedFile}
          onChange={event => setImportPassword(event.currentTarget.value)}
        />
        <button
          type="button"
          className="button button-primary cr16-import-action"
          disabled={!encryptedFile || analyzing || importing || importPassword.length < 12 || importPassword.length > 1024}
          onClick={() => void handleAnalyzeEncrypted()}
        >
          {analyzing ? 'Analisando…' : 'Descriptografar e analisar backup'}
        </button>
        <p className="cr16-import-footnote">Envelope protegido: até 24 MiB; conteúdo JSON recuperado: até 16 MiB. Senha apagada do campo após cada tentativa. O conteúdo descriptografado permanece apenas na memória enquanto a prévia estiver aberta; recarregar a página descarta a prévia.</p>
      </fieldset>
      {analyzing && <p role="status">Analisando arquivo e dados locais…</p>}
      {importing && <p role="status">Validando novamente e aplicando a transação atômica…</p>}
      {error && <p role="alert" className="editor-error">{error}</p>}
      {success && <p role="status" className="editor-feedback">{success}</p>}
      {analysis && (
        <div className="backup-analysis-results">
          <p role="status">Análise {importKind === 'encrypted' ? 'criptografada' : 'JSON'} concluída. Schema original {analysis.sourceSchemaVersion}, normalizado para 5. Nenhum dado local foi alterado.</p>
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
              <p>Sem uma escolha explícita, o registro local continua protegido. Revise cada conflito antes de preparar a importação.</p>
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
            </section>
          ) : <p>Nenhum conflito identificado. Registros novos ainda exigem confirmação para importar.</p>}
          <button type="button" className="button button-primary" disabled={!resolution?.ready || importing} onClick={() => { setConfirmed(true); setAcknowledged(false) }}>
            Conferir decisões da prévia
          </button>
          {confirmed && resolution?.ready && (
            <div className="backup-import-confirmation">
              <p role="status">Prévia de decisões concluída: manter local {resolution.keepLocal}; usar backup {resolution.useBackup}. Nenhum dado foi alterado nesta revisão.</p>
              <p><strong>Atenção:</strong> novos registros serão adicionados e registros com escolha “Usar backup” serão substituídos. Não será criada uma cópia de segurança automática.</p>
              <label>
                <input type="checkbox" checked={acknowledged} disabled={importing} onChange={event => setAcknowledged(event.target.checked)} />
                Confirmo que revisei as decisões e autorizo a importação deste arquivo {importKind === 'encrypted' ? 'criptografado' : 'JSON'}.
              </label>
              <button type="button" className="button button-primary" disabled={!acknowledged || importing} onClick={() => void handleImport()}>
                {importing ? 'Importando…' : importKind === 'encrypted' ? 'Confirmar importação criptografada' : 'Confirmar importação JSON'}
              </button>
            </div>
          )}
          <p>O estado local pode mudar após a prévia. Antes de gravar, o aplicativo revalida arquivo e dados na mesma transação; qualquer conflito de concorrência interrompe integralmente a operação.</p>
        </div>
      )}
    </div>
  )
}