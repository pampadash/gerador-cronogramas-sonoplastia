import { useEffect, useState } from 'react'
import { getEditableDrafts, draftRecoveryIssue, type EditableDraftRecord } from './storage/database.ts'
import { OperationDialog } from './OperationDialog.tsx'

function dateLabel(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value || 'Data não informada'
}

function timestampLabel(value: string): string {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Atualização não informada' : date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function DraftRecovery({ currentDraftId, disabled, onRecover }: {
  currentDraftId: string
  disabled: boolean
  onRecover: (source: EditableDraftRecord) => Promise<void>
}) {
  const [open, setOpen] = useState(false)
  const [reload, setReload] = useState(0)
  const [records, setRecords] = useState<EditableDraftRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [target, setTarget] = useState<EditableDraftRecord | null>(null)

  useEffect(() => {
    if (!open) return
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      setLoading(true)
      setError('')
      void getEditableDrafts().then(drafts => {
        if (!cancelled) setRecords(drafts.filter(draft => draft.id !== currentDraftId))
      }).catch(() => {
        if (!cancelled) { setRecords([]); setError('Não foi possível listar os rascunhos salvos. Nenhum registro foi alterado.') }
      }).finally(() => { if (!cancelled) setLoading(false) })
    })
    return () => { cancelled = true }
  }, [open, reload, currentDraftId])

  return <section className="editor-panel draft-recovery" aria-label="Recuperação de rascunhos">
    <div className="editor-panel-heading">
      <div>
        <h2>Rascunhos salvos neste dispositivo</h2>
        <p>Recupere um rascunho anterior como uma cópia independente. O original e seu histórico permanecem intactos.</p>
      </div>
      <button type="button" className="button button-outline draft-recovery-button" aria-expanded={open}
        onClick={() => { setOpen(value => !value); setTarget(null) }}>{open ? 'Ocultar rascunhos' : 'Listar rascunhos'}</button>
    </div>
    {open && <>
      <p className="editor-disclaimer">A recuperação não cria uma versão histórica. O próximo salvamento explícito criará um cronograma independente. Rascunhos de sessões anteriores, inclusive vazios, podem aparecer aqui.</p>
      {disabled && <p className="editor-disclaimer">Aguarde o autosave do editor atual. Em caso de falha, exporte o conteúdo em memória antes de sair.</p>}
      <button type="button" className="button button-outline draft-recovery-button" disabled={loading} onClick={() => { setRecords([]); setReload(value => value + 1) }}>Atualizar rascunhos</button>
      {loading && <p role="status">Carregando rascunhos…</p>}
      {error && <p className="editor-error" role="alert">{error}</p>}
      {!loading && !error && records.length === 0 && <p>Nenhum outro rascunho salvo encontrado.</p>}
      {!loading && !error && records.map(draft => {
        const issue = draftRecoveryIssue(draft)
        const model = draft.contents?.visual?.templateSnapshot?.name ?? draft.templateId ?? 'Texto livre'
        return <article key={draft.id} className="draft-recovery-item">
          <div>
            <h3>{model}</h3>
            <p>{dateLabel(draft.date)} · {draft.activeMode === 'visual' ? 'Editor visual' : 'Texto livre'}</p>
            <p className="editor-disclaimer">Atualizado em {timestampLabel(draft.updatedAt)}</p>
            {issue && <p className="editor-error">{issue}</p>}
          </div>
          <button type="button" className="button button-outline draft-recovery-button" disabled={disabled || !!issue}
            onClick={() => setTarget(draft)}>Recuperar como novo rascunho</button>
        </article>
      })}
    </>}
    {target && <OperationDialog request={{
      title: 'Recuperar como novo rascunho?',
      description: `Recuperar a programação de ${dateLabel(target.date)} em uma nova sessão independente? O rascunho atual já salvo, o rascunho original e o histórico serão preservados.`,
      confirmLabel: 'Recuperar cópia',
      onConfirm: async () => {
        if (disabled) throw new Error('Aguarde o autosave do editor atual antes de recuperar.')
        await onRecover(target)
      },
    }} onClose={() => setTarget(null)} />}
  </section>
}
