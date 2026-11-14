import { useEffect, useRef, type ReactNode } from 'react'
import type { ConversionResult, ConversionPlan, ConflictChoice } from './conversion/textConversion.ts'
import type { ReviewIssue } from './validation/scheduleReview.ts'

type DialogProps = { title: string; busy: boolean; onCancel: () => void; children: ReactNode }
function ReviewDialog({ title, busy, onCancel, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const element = ref.current
    if (element && !element.open) element.showModal()
    return () => { if (element?.open) element.close() }
  }, [])
  return <dialog ref={ref} className="editor-review-dialog" aria-label={title} onCancel={event => { event.preventDefault(); if (!busy) onCancel() }}>
    <div className="editor-panel editor-review-content"><h2>{title}</h2>{children}</div>
  </dialog>
}

export function ConversionReview({ result, plan, choices, onChoice, date, preview, error, busy, onCancel, onConfirm }: {
  result: ConversionResult; plan: ConversionPlan; choices: Record<string, ConflictChoice>; onChoice: (id: string, choice: ConflictChoice) => void;
  date: string; preview: string; error: string; busy: boolean; onCancel: () => void; onConfirm: () => void;
}) {
  return <ReviewDialog title="Revisar conversão" busy={busy} onCancel={onCancel}>
    <p role="status">{result.status === 'none' ? 'Nenhum campo reconhecido com confiança. O texto livre não será alterado.' : `${result.recognizedCount} bloco(s) editável(is) reconhecido(s). ${result.status === 'partial' ? 'Há trechos não reconhecidos.' : 'Os trechos significativos foram reconhecidos.'}`}</p>
    <p>Data proposta: <strong>{date}</strong>. Se a data for diferente de uma versão existente, o salvamento poderá criar outro cronograma.</p>
    <div className="editor-review-grid"><section><h3>Texto original</h3><pre className="whatsapp-preview">{result.source}</pre></section><section><h3>Resultado proposto</h3><pre className="whatsapp-preview">{preview || 'Sem conversão disponível.'}</pre></section></div>
    {result.status !== 'none' && <>
      <section><h3>Trechos reconhecidos</h3><ul>{result.segments.filter(segment => segment.blockId || segment.headerDate).map((segment,index) => <li key={index}><strong>{segment.title ?? 'Cabeçalho / data'}</strong><pre className="history-free-text">{segment.raw}</pre></li>)}</ul></section>
      {plan.conflicts.length > 0 && <section><h3>Conflitos com campos preenchidos</h3>{plan.conflicts.map(conflict => <fieldset key={conflict.id} className="editor-review-conflict" disabled={busy}><legend>{conflict.title}</legend>
        <pre className="history-free-text">Atual: {JSON.stringify(conflict.existing)}{'\n'}Reconhecido: {JSON.stringify(conflict.converted)}</pre>
        <label className="editor-field"><span>Escolha explicitamente</span><select value={choices[conflict.id] ?? ''} onChange={e => { if (e.target.value === 'existing' || e.target.value === 'converted') onChoice(conflict.id, e.target.value) }}><option value="">Selecione…</option><option value="existing">Manter atual e preservar trecho original</option><option value="converted">Usar valor reconhecido</option></select></label>
      </fieldset>)}</section>}
      <section><h3>Blocos de texto livre preservados ({plan.freeTextBlocks.length})</h3><p>Os blocos permanecem literais e aparecem depois da estrutura visual, na ordem em que foram preservados. O texto original completo também será salvo no histórico.</p>{plan.freeTextBlocks.map((fragment, index) => <pre className="history-free-text" key={index}>{fragment}</pre>)}</section>
    </>}
    {error && <p className="editor-error" role="alert">{error}</p>}
    <div className="preview-actions"><button type="button" className="button button-outline" disabled={busy} onClick={onCancel}>Voltar ao texto livre</button><button type="button" className="button button-primary" disabled={busy || result.status === 'none' || plan.unresolved || !preview} onClick={onConfirm}>{busy ? 'Preservando original…' : 'Salvar original e aplicar conversão'}</button></div>
  </ReviewDialog>
}

export function VersionReview({ preview, date, issues, busy, error, onCancel, onConfirm }: { preview: string; date: string; issues: ReviewIssue[]; busy: boolean; error: string; onCancel: () => void; onConfirm: () => void }) {
  return <ReviewDialog title="Revisar nova versão" busy={busy} onCancel={onCancel}>
    <p>Data: <strong>{date}</strong>. Confira a prévia completa antes de confirmar.</p>
    {issues.length === 0 ? <p role="status">Nenhum campo obrigatório pendente detectado.</p> : <section><h3>Pendências da revisão</h3><ul>{issues.map((issue,index) => <li key={`${issue.blockId}-${index}`} className={issue.severity === 'error' ? 'editor-error' : 'editor-review-warning'}><strong>{issue.label}</strong>: {issue.message}</li>)}</ul></section>}
    <pre className="whatsapp-preview">{preview}</pre>
    {error && <p className="editor-error" role="alert">{error}</p>}
    <div className="preview-actions"><button type="button" className="button button-outline" disabled={busy} onClick={onCancel}>Voltar e editar</button><button type="button" className="button button-primary" disabled={busy || !preview.trim() || issues.some(i => i.severity === 'error')} onClick={onConfirm}>{busy ? 'Salvando…' : 'Confirmar salvamento'}</button></div>
  </ReviewDialog>
}
