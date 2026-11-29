import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin, type ResolvedConfig } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'

const legalPages = ['termos', 'privacidade', 'cookies']
const marker = '<!-- cronossom:app-assets -->'
const devEntry = '<script type="module" src="/src/main.tsx"></script>'

function legalDocuments(): Plugin {
  let config: ResolvedConfig
  const withAssets = (html: string, assets: string) => {
    if (html.split(marker).length !== 2) throw new Error('Marcador de documentos legais divergente')
    return html.replace(marker, assets)
  }
  return {
    name: 'cronossom-legal-documents',
    configResolved(resolved) { config = resolved },
    // public/ mantém o HTML legível por crawlers. O servidor DEV aplica os mesmos recursos da entrada React.
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = new URL(req.url ?? '/', 'http://localhost').pathname
        const page = legalPages.find(name => pathname === `/${name}/` || pathname === `/${name}/index.html`)
        if (!page || (req.method !== 'GET' && req.method !== 'HEAD')) { next(); return }
        try {
          const html = await readFile(resolve(config.publicDir, page, 'index.html'), 'utf8')
          const transformed = await server.transformIndexHtml(pathname, withAssets(html, devEntry))
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(req.method === 'HEAD' ? undefined : transformed)
        } catch (error) { next(error) }
      })
    },
    // Reutiliza os nomes com hash do build principal em vez de fixar nomes de bundles no HTML público.
    async closeBundle() {
      if (config.command !== 'build') return
      const dist = resolve(config.root, config.build.outDir)
      const index = await readFile(resolve(dist, 'index.html'), 'utf8')
      const scripts = index.match(/<script\b[^>]*\btype="module"[^>]*\bsrc="[^"]+"[^>]*><\/script>/g) ?? []
      const links = (index.match(/<link\b[^>]*>/g) ?? []).filter(tag => /\brel="(?:stylesheet|modulepreload)"/.test(tag))
      if (scripts.length !== 1 || !links.some(tag => /\brel="stylesheet"/.test(tag))) throw new Error('Recursos da entrada principal não encontrados')
      for (const page of legalPages) {
        const source = await readFile(resolve(config.publicDir, page, 'index.html'), 'utf8')
        await writeFile(resolve(dist, page, 'index.html'), withAssets(source, [...links, ...scripts].join('\n')), 'utf8')
      }
    },
  }
}

export default defineConfig({ plugins: [react(), legalDocuments()] })
