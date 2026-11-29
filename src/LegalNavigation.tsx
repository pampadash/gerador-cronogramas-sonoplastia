import { useEffect } from 'react'
import { SiteNavigationV11 } from './experience/SiteNavigationV11.tsx'
import { useTheme } from './theme/useTheme.ts'

const legalPaths = ['/termos/', '/privacidade/', '/cookies/']

export function LegalNavigation() {
  const { mode, setMode } = useTheme()

  useEffect(() => {
    let pending: AbortController | undefined
    let motion: Animation | undefined
    // Só o texto e o indicador mudam. A navbar React permanece montada durante a leitura.
    async function openDocument(url: URL, push: boolean) {
      pending?.abort()
      motion?.cancel()
      const controller = new AbortController()
      pending = controller
      try {
        const response = await fetch(url, { signal: controller.signal })
        if (!response.ok || new URL(response.url).origin !== location.origin) throw new Error('Documento indisponível')
        const next = new DOMParser().parseFromString(await response.text(), 'text/html')
        const incoming = next.querySelector<HTMLElement>('#conteudo')
        const current = document.querySelector<HTMLElement>('#conteudo')
        const links = document.querySelector<HTMLElement>('.legal-doc-nav')
        const index = legalPaths.indexOf(url.pathname)
        if (!incoming || !current || !links || index < 0) throw new Error('Estrutura do documento inválida')
        if (controller.signal.aborted) return
        current.replaceChildren(...Array.from(incoming.childNodes).map(node => document.importNode(node, true)))
        document.title = next.title
        // Os metadados acompanham a URL quando a leitura muda sem recarregar a navbar.
        const metadata = ['link[rel="canonical"]', 'meta[name="description"]', 'meta[property="og:url"]', 'meta[property="og:title"]', 'meta[property="og:description"]', 'meta[name="twitter:title"]', 'meta[name="twitter:description"]']
        for (const selector of metadata) {
          const attribute = selector.startsWith('link') ? 'href' : 'content'
          const value = next.querySelector(selector)?.getAttribute(attribute)
          if (value) document.querySelector(selector)?.setAttribute(attribute, value)
        }
        if (push) history.pushState(null, '', url)
        links.dataset.active = String(index)
        links.querySelectorAll('a').forEach(link => {
          if (new URL(link.href).pathname === url.pathname) link.setAttribute('aria-current', 'page')
          else link.removeAttribute('aria-current')
        })
        window.scrollTo({ top: 0, behavior: 'instant' })
        current.querySelector('h1')?.focus({ preventScroll: true })
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches && typeof current.animate === 'function') {
          motion = current.animate([{ translate: '0 10px' }, { translate: '0 0' }], { duration: 320, easing: 'cubic-bezier(.22,.78,.22,1)' })
        }
      } catch {
        if (!controller.signal.aborted) location.assign(url.href)
      }
    }
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[data-legal-route]')
      if (!link || link.target || link.hasAttribute('download')) return
      const url = new URL(link.href)
      if (url.origin !== location.origin || !legalPaths.includes(url.pathname)) return
      event.preventDefault()
      if (url.pathname === location.pathname) { pending?.abort(); return }
      void openDocument(url, true)
    }
    const pop = () => {
      const url = new URL(location.href)
      if (legalPaths.includes(url.pathname)) void openDocument(url, false)
      else location.reload()
    }
    document.addEventListener('click', click)
    window.addEventListener('popstate', pop)
    return () => {
      pending?.abort()
      motion?.cancel()
      document.removeEventListener('click', click)
      window.removeEventListener('popstate', pop)
    }
  }, [])

  return <SiteNavigationV11 page={null} mode={mode} setMode={setMode} onNavigate={page => location.assign(page === 'home' ? '/' : `/?pagina=${page}`)} />
}
