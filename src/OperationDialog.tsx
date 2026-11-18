import { useEffect, useId, useRef, useState } from 'react'

export interface OperationRequest {
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  focusAfterSuccess?: 'page-heading'
  onConfirm: () => Promise<void>
}

export function OperationDialog({ request, onClose }: { request: OperationRequest; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const cancelButton = useRef<HTMLButtonElement>(null)
  const running = useRef(false)
  const focusHeadingOnClose = useRef(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const titleId = useId()
  const descriptionId = useId()
  useEffect(() => {
    const element = dialog.current
    const previous = document.activeElement
    if (element && !element.open) element.showModal()
    cancelButton.current?.focus()
    return () => {
      if (element?.open) element.close()
      // A successful removal can leave its trigger connected until an async list refresh.
      if (focusHeadingOnClose.current) document.querySelector<HTMLElement>('main .page-heading h1')?.focus()
      else if (previous instanceof HTMLElement && previous.isConnected) previous.focus()
      else document.querySelector<HTMLElement>('main .page-heading h1')?.focus()
    }
  }, [])
  async function confirm() {
    if (running.current) return
    running.current = true
    setBusy(true)
    setError('')
    try {
      await request.onConfirm()
      focusHeadingOnClose.current = request.focusAfterSuccess === 'page-heading'
      onClose()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Não foi possível concluir a operação. Tente novamente.')
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return <dialog ref={dialog} className="editor-review-dialog operation-dialog" aria-labelledby={titleId} aria-describedby={descriptionId}
    onCancel={event => { event.preventDefault(); if (!running.current) onClose() }}>
    <div className="editor-panel editor-review-content">
      <h2 id={titleId}>{request.title}</h2>
      <p id={descriptionId}>{request.description}</p>
      {request.destructive && <p className="operation-warning">Esta ação não poderá ser desfeita.</p>}
      {error && <p className="editor-error" role="alert">{error}</p>}
      <div className="operation-actions">
        <button ref={cancelButton} type="button" className="button button-outline" disabled={busy} onClick={onClose}>Cancelar</button>
        <button type="button" className={`button ${request.destructive ? 'operation-danger' : 'button-primary'}`} disabled={busy} onClick={() => void confirm()}>{busy ? 'Processando…' : request.confirmLabel}</button>
      </div>
      {busy && <p role="status">Aguarde a conclusão da operação local.</p>}
    </div>
  </dialog>
}
