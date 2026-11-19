import { test } from './fixtures.ts'
import { captureVisualBase, visualPages, visualViewports } from './helpers/visual.ts'

// 6 pages × 3 primary viewports; each test gets its own disposable context.
for (const [pageIndex, target] of visualPages.entries()) {
  for (const [viewportIndex, size] of visualViewports.entries()) {
    const id = `E2E-${String(43 + pageIndex * 3 + viewportIndex).padStart(3,'0')}`
    test(`${id} — 027-D1: ${target.title} ${size.width}x${size.height}`, async ({page}, testInfo) => {
      test.setTimeout(120_000)
      await captureVisualBase(page,testInfo,id,target,size)
    })
  }
}
