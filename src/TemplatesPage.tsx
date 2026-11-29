import { useEffect, useState } from 'react'
import type { CustomTemplateRecord } from './backup/backupSchema.ts'
import { deleteManagedCustomTemplate, getCustomTemplates, saveManagedCustomTemplate } from './storage/database.ts'
import { officialTemplates } from './templates/officialTemplates.ts'
import { BLOCK_KINDS, blockFields, createBlock, createEmptyTemplate, duplicateBlock, duplicateTemplate, makeCustomTemplateRecord, moveBlock, readCustomTemplateDefinition, removeBlock } from './templates/customTemplates.ts'
import type { BlockDefinition, BlockFormatting, BlockKind, FieldDefinition, TemplateDefinition } from './templates/templateDefinition.ts'
import { captureTemplateSnapshot } from './templates/templateSnapshot.ts'
import { formatWhatsAppSchedule } from './formatter/whatsappFormatter.ts'

const literalSettings = [
  ['marker', 'Marcador do bloco', '● '], ['punctuation', 'Pontuação do rótulo', ':'],
  ['valuePrefix', 'Prefixo do valor', ''], ['emptyValue', 'Valor quando vazio', 'indefinido'],
  ['secondaryEmptyValue', 'Valor secundário vazio', 'indefinido'], ['itemMarker', 'Marcador de item', '• '],
  ['itemLabel', 'Rótulo de item', 'Hino'], ['itemSeparator', 'Separador de campos', ' - '],
  ['linkMarker', 'Marcador do link', ''], ['linkPrefix', 'Prefixo do link', 'Link: '],
] as const

type LiteralKey = typeof literalSettings[number][0]

function LiteralSetting({ label, value, fallback, onChange, disabled }: { label: string; value: string | undefined; fallback: string; onChange: (value: string | undefined) => void; disabled: boolean }) {
  return <div className="editor-field">
    <label className="managed-template-check"><input type="checkbox" checked={value !== undefined} disabled={disabled} onChange={event => onChange(event.target.checked ? fallback : undefined)} />Personalizar {label.toLocaleLowerCase('pt-BR')}</label>
    {value !== undefined && <input aria-label={label} value={value} disabled={disabled} onChange={event => onChange(event.target.value)} />}
  </div>
}

function BlockEditor({ block, allBlocks, change, busy }: { block: BlockDefinition; allBlocks: BlockDefinition[]; change: (block: BlockDefinition) => void; busy: boolean }) {
  const fields = blockFields(block)
  function setFormatting<K extends keyof BlockFormatting>(key: K, value: BlockFormatting[K]) {
    const formatting = { ...block.formatting, [key]: value }
    change({ ...block, formatting })
  }
  function updateField(id: string, patch: Partial<FieldDefinition>) {
    change({ ...block, fields: fields.map(field => field.id === id ? { ...field, ...patch } : field) })
  }
  function applies(key: LiteralKey) {
    if (key === 'linkMarker' || key === 'linkPrefix') return block.kind === 'music-message'
    if (key === 'itemLabel') return block.kind === 'hymn-group'
    if (key === 'itemMarker') return block.kind === 'hymn-group' || block.kind === 'announcements'
    if (key === 'itemSeparator') return ['hymn', 'hymn-group', 'announcements', 'music-message'].includes(block.kind)
    if (key === 'secondaryEmptyValue') return ['hymn', 'hymn-group', 'announcements'].includes(block.kind)
    if (key === 'valuePrefix') return block.kind !== 'announcements' && (block.kind !== 'fixed' || !!block.protectedValues?.length)
    return key !== 'emptyValue' || block.kind !== 'fixed'
  }
  function defaultLiteral(key: LiteralKey, fallback: string) {
    if (key === 'itemSeparator' && (block.kind === 'hymn' || block.kind === 'hymn-group')) return '  - '
    if (key === 'emptyValue' && block.kind === 'music-message') return 'Indefinido'
    if (key === 'secondaryEmptyValue' && block.kind === 'announcements') return 'Indefinido'
    if (key === 'secondaryEmptyValue') return block.formatting?.emptyValue ?? fallback
    return fallback
  }
  return <div className="managed-template-block">
    <div className="managed-template-fields">
      <label className="editor-field"><span>Título do bloco</span><input value={block.title} disabled={busy} onChange={e => change({ ...block, title: e.target.value })} /></label>
      <label className="editor-field"><span>Tipo</span><select value={block.kind} disabled={busy} onChange={e => {
        const replacement = createBlock(e.target.value as BlockKind, block.id)
        change({ ...replacement, title: block.title, required: block.required, removableInCopy: block.removableInCopy })
      }}>{BLOCK_KINDS.map(kind => <option key={kind.kind} value={kind.kind}>{kind.label}</option>)}</select></label>
      <label className="managed-template-check"><input type="checkbox" checked={block.required} disabled={busy} onChange={e => change({ ...block, required: e.target.checked, ...(e.target.checked ? { removableInCopy: false, removeTogetherWith: undefined } : {}) })} />Bloco obrigatório</label>
      <label className="managed-template-check"><input type="checkbox" checked={block.removableInCopy ?? false} disabled={busy || block.required} onChange={e => change({ ...block, removableInCopy: e.target.checked, ...(e.target.checked ? {} : { removeTogetherWith: undefined }) })} />Permitir remover desta cópia</label>
      {block.kind === 'fixed' && <label className="editor-field"><span>Valor fixo (opcional)</span><input value={block.protectedValues?.[0] ?? ''} disabled={busy} onChange={e => change({ ...block, protectedValues: e.target.value === '' ? undefined : [e.target.value] })} /></label>}
      {(block.kind === 'hymn-group' || block.kind === 'announcements') && <label className="editor-field"><span>Limite de itens</span><input type="number" min={0} step={1} value={block.maxItems ?? (block.kind === 'hymn-group' ? 3 : 10)} disabled={busy} onChange={e => change({ ...block, maxItems: e.target.value === '' ? undefined : Number(e.target.value) })} /></label>}
    </div>
    <details>
      <summary>Campos e rótulos</summary>
      {fields.length === 0 && <p>Este tipo não possui campos editáveis.</p>}
      {fields.map(field => <div key={field.id} className="managed-template-fields">
        <label className="editor-field"><span>Rótulo ({field.id})</span><input value={field.label} disabled={busy} onChange={e => updateField(field.id, { label: e.target.value })} /></label>
        <label className="editor-field"><span>Texto de exemplo</span><input value={field.placeholder ?? ''} disabled={busy} onChange={e => updateField(field.id, { placeholder: e.target.value || undefined })} /></label>
        <label className="managed-template-check"><input type="checkbox" checked={field.required} disabled={busy} onChange={e => updateField(field.id, { required: e.target.checked })} />Campo obrigatório</label>
        {block.kind === 'text' && field.id === 'value' && <label className="editor-field"><span>Entrada</span><select value={field.inputType ?? 'text'} disabled={busy} onChange={e => updateField(field.id, { inputType: e.target.value as 'text' | 'url' })}><option value="text">Texto</option><option value="url">URL</option></select></label>}
      </div>)}
    </details>
    <details>
      <summary>Formatação para WhatsApp</summary>
      <div className="managed-template-fields">
        {literalSettings.filter(([key]) => applies(key)).map(([key, label, fallback]) => <LiteralSetting key={key} label={label} value={block.formatting?.[key]} fallback={defaultLiteral(key, fallback)} disabled={busy} onChange={value => setFormatting(key, value)} />)}
        {block.kind !== 'announcements' && (block.kind !== 'fixed' || !!block.protectedValues?.length) && <label className="editor-field"><span>Posição do valor</span><select value={block.formatting?.valuePosition ?? 'inline'} disabled={busy} onChange={e => setFormatting('valuePosition', e.target.value as 'inline' | 'new-line')}><option value="inline">Mesma linha</option><option value="new-line">Nova linha</option></select></label>}
        <label className="managed-template-check"><input type="checkbox" checked={block.formatting?.boldLabel !== false} disabled={busy} onChange={e => setFormatting('boldLabel', e.target.checked)} />Rótulo em negrito</label>
        <label className="managed-template-check"><input type="checkbox" checked={!block.required && (block.formatting?.hideWhenEmpty ?? block.kind === 'hymn-group')} disabled={busy || block.required || block.kind === 'fixed'} onChange={e => setFormatting('hideWhenEmpty', e.target.checked)} />Ocultar bloco opcional vazio</label>
      </div>
    </details>
    <details>
      <summary>Dependências e remoção conjunta</summary>
      <label className="editor-field"><span>Exibir somente se a lista tiver itens</span><select value={block.visibleWhenItemsIn ?? ''} disabled={busy} onChange={e => change({ ...block, visibleWhenItemsIn: e.target.value || undefined })}>
        <option value="">Sem dependência</option>{allBlocks.filter(item => item.id !== block.id && ['hymn-group', 'announcements'].includes(item.kind)).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      {block.removableInCopy && !block.required && <>
        <p>Ao remover este bloco, omitir também:</p>
        {allBlocks.filter(item => item.id !== block.id && !item.required).map(item => <label key={item.id} className="managed-template-check"><input type="checkbox" disabled={busy} checked={block.removeTogetherWith?.includes(item.id) ?? false} onChange={e => change({ ...block, removeTogetherWith: e.target.checked ? [...(block.removeTogetherWith ?? []), item.id] : (block.removeTogetherWith ?? []).filter(id => id !== item.id) })} />{item.title}</label>)}
      </>}
    </details>
  </div>
}

export function TemplatesPage({ onSelectTemplate }: { onSelectTemplate: (id: string) => void }) {
  const [records, setRecords] = useState<CustomTemplateRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [draft, setDraft] = useState<TemplateDefinition | null>(null)
  const [original, setOriginal] = useState<CustomTemplateRecord | null>(null)
  const [deleting, setDeleting] = useState<CustomTemplateRecord | null>(null)
  const [newKind, setNewKind] = useState<BlockKind>('text')

  useEffect(() => {
    let cancelled = false
    getCustomTemplates().then(items => { if (!cancelled) setRecords(items) })
      .catch(() => { if (!cancelled) setError('Não foi possível carregar os modelos.') })
      .finally(() => { if (!cancelled) setLoading(false) })
    return () => { cancelled = true }
  }, [])

  function begin(model: TemplateDefinition, record: CustomTemplateRecord | null = null) {
    setDraft(model); setOriginal(record); setError(''); setMessage(''); setDeleting(null)
  }
  async function refresh() {
    try { setRecords(await getCustomTemplates()) } catch { setError('A operação foi salva, mas não foi possível atualizar a lista. Reabra a página.') }
  }
  async function save() {
    if (!draft || busy) return
    setBusy(true); setError(''); setMessage('')
    try {
      const record = makeCustomTemplateRecord(draft, original)
      await saveManagedCustomTemplate(record, original?.updatedAt ?? null)
      setDraft(null); setOriginal(null); setMessage('Modelo salvo neste dispositivo.')
      await refresh()
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível salvar o modelo.') }
    finally { setBusy(false) }
  }
  async function confirmDeletion() {
    if (!deleting || busy) return
    setBusy(true); setError(''); setMessage('')
    try {
      await deleteManagedCustomTemplate(deleting.id, deleting.updatedAt)
      setDeleting(null); setMessage('Modelo excluído. Cronogramas e rascunhos existentes foram preservados.')
      await refresh()
    } catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível excluir o modelo.') }
    finally { setBusy(false) }
  }
  let preview = ''
  let previewError = ''
  if (draft) {
    try { preview = formatWhatsAppSchedule({ template: captureTemplateSnapshot(draft), date: '2026-11-14' }) }
    catch { previewError = 'Revise os títulos, limites e dependências para visualizar a prévia.' }
  }

  return <div className="page-stack">
    <section className="intro-panel"><div><h2>Estruturas de programação</h2><p>Utilize os modelos oficiais protegidos ou crie uma estrutura personalizada. Os cronogramas existentes mantêm suas próprias definições.</p></div></section>
    {error && <p className="editor-error" role="alert">{error}</p>}
    {message && <p className="editor-feedback" role="status">{message}</p>}
    {draft ? <>
      <section className="editor-panel">
        <h2>{original ? 'Editar modelo' : 'Novo modelo'}</h2>
        <div className="managed-template-fields">
          <label className="editor-field"><span>Nome</span><input value={draft.name} disabled={busy} onChange={e => setDraft({ ...draft, name: e.target.value })} /></label>
          <label className="editor-field"><span>Cabeçalho (opcional)</span><input value={draft.headerName ?? ''} disabled={busy} onChange={e => setDraft({ ...draft, headerName: e.target.value || undefined })} /></label>
          <label className="editor-field"><span>Descrição</span><textarea value={draft.description} disabled={busy} onChange={e => setDraft({ ...draft, description: e.target.value })} /></label>
        </div>
        <div className="managed-template-actions managed-template-add-row">
          <label className="editor-field"><span>Tipo do novo bloco</span><select value={newKind} disabled={busy} onChange={e => setNewKind(e.target.value as BlockKind)}>{BLOCK_KINDS.map(kind => <option key={kind.kind} value={kind.kind}>{kind.label}</option>)}</select></label>
          <button className="button button-outline managed-template-add-button" disabled={busy} onClick={() => setDraft({ ...draft, blocks: [...draft.blocks, createBlock(newKind)] })}>Adicionar bloco</button>
        </div>
      </section>
      <div className="managed-template-list">{draft.blocks.map((block, index) => <section className="editor-panel" key={block.id}>
        <div className="managed-template-actions"><strong>{index + 1}. {block.title || 'Sem título'}</strong>
          <button className="button button-outline" disabled={busy || index === 0} onClick={() => setDraft(moveBlock(draft, block.id, -1))} aria-label={`Subir ${block.title}`}>↑</button>
          <button className="button button-outline" disabled={busy || index === draft.blocks.length - 1} onClick={() => setDraft(moveBlock(draft, block.id, 1))} aria-label={`Descer ${block.title}`}>↓</button>
          <button className="button button-outline" disabled={busy} onClick={() => setDraft(duplicateBlock(draft, block.id))}>Duplicar bloco</button>
          <button className="button button-outline" disabled={busy} onClick={() => setDraft(removeBlock(draft, block.id))}>Remover bloco</button>
        </div>
        <BlockEditor block={block} allBlocks={draft.blocks} busy={busy} change={next => setDraft(prev => prev ? { ...prev, blocks: prev.blocks.map(item => item.id === block.id ? next : item) } : prev)} />
      </section>)}</div>
      <section className="editor-panel"><h2>Prévia de exemplo (14/11/2026)</h2>{previewError ? <p>{previewError}</p> : <pre className="managed-template-preview">{preview}</pre>}</section>
      <div className="managed-template-actions"><button className="button button-primary" disabled={busy || !!previewError || draft.blocks.length === 0} onClick={() => void save()}>{busy ? 'Salvando…' : 'Salvar modelo'}</button><button className="button button-outline" disabled={busy} onClick={() => { setDraft(null); setOriginal(null); setError('') }}>Cancelar edição</button></div>
    </> : <>
      <div className="managed-template-actions"><button className="button button-primary" disabled={busy || loading} onClick={() => begin(createEmptyTemplate())}>+ Novo modelo</button></div>
      <h2>Modelos oficiais</h2>
      <div className="managed-template-list">{Object.values(officialTemplates).map(model => <section className="editor-panel" key={model.id}><h3>{model.name}</h3><p>{model.description} · {model.blocks.length} blocos · Protegido</p><div className="managed-template-actions"><button className="button button-outline" disabled={busy} onClick={() => onSelectTemplate(model.id)}>Utilizar</button><button className="button button-outline" disabled={busy} onClick={() => begin(duplicateTemplate(model))}>Duplicar</button></div></section>)}</div>
      <h2>Modelos personalizados</h2>
      {loading ? <p role="status">Carregando modelos…</p> : records.length === 0 ? <p>Nenhum modelo personalizado.</p> : <div className="managed-template-list">{records.map(record => {
        let definition: TemplateDefinition | null = null
        try { definition = readCustomTemplateDefinition(record) } catch { /* Preservar registros legados sem os substituir. */ }
        return <section className="editor-panel" key={record.id}><h3>{record.name}</h3><p>{record.description}</p>
          {definition ? <><p>{definition.blocks.length} blocos</p><div className="managed-template-actions"><button className="button button-outline" disabled={busy} onClick={() => onSelectTemplate(record.id)}>Utilizar</button><button className="button button-outline" disabled={busy} onClick={() => { if (definition) begin(definition, record) }}>Editar</button><button className="button button-outline" disabled={busy} onClick={() => { if (definition) begin(duplicateTemplate(definition)) }}>Duplicar</button><button className="button button-outline" disabled={busy} onClick={() => setDeleting(record)}>Excluir</button></div></> : <p role="status">Definição legada ou inválida. Registro preservado; não disponível para edição ou uso.</p>}
        </section>
      })}</div>}
      {deleting && <section className="editor-panel" role="group" aria-label="Confirmar exclusão"><h3>Excluir {deleting.name}?</h3><p>O modelo será removido da lista. Os cronogramas e rascunhos que possuem sua definição continuarão disponíveis.</p><div className="managed-template-actions"><button className="button button-outline" disabled={busy} onClick={() => void confirmDeletion()}>Confirmar exclusão do modelo</button><button className="button button-outline" disabled={busy} onClick={() => setDeleting(null)}>Cancelar</button></div></section>}
    </>}
  </div>
}
