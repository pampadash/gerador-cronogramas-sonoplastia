import { test as base, expect, type BrowserContext } from '@playwright/test'

export const testOrigin = 'http://127.0.0.1:5196'

export async function restrictNetwork(context: BrowserContext, baseURL: string | undefined) {
  if (baseURL !== testOrigin) throw new Error('Origem E2E não autorizada')
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin === testOrigin) await route.continue()
    else await route.abort('blockedbyclient')
  })
}

export const test = base.extend<{ networkGuard: void }>({
  networkGuard: [async ({ context, baseURL }, use) => {
    await restrictNetwork(context, baseURL)
    await use()
  }, { auto: true }],
})

export { expect }
