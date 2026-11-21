import { writeFile } from 'node:fs/promises'
import { expect, test } from './fixtures.ts'
import { visualPages, openVisualPage } from './helpers/visual.ts'
import { dateA, dateField, textField, waitText } from './helpers/app.ts'

// 027-D4A: contexto isolado e rede limitada ao localhost pelo fixture.
// browserName deve ser definido no nivel superior do arquivo de testes.
const browserName = 'firefox' as const
const viewports = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
] as const

test.use({ browserName, locale: 'pt-BR', timezoneId: 'America/Belem' })

for (const size of viewports) {
  test(`D4 locale ${browserName} ${size.width}x${size.height}`, async ({ page }, info) => {
    await page.setViewportSize(size)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Visão geral', exact: true })).toBeVisible()
    const observed = await page.evaluate(() => {
      const instant = new Date('2026-11-21T03:00:00.000Z')
      return {
        language: navigator.language,
        intlLocale: Intl.DateTimeFormat().resolvedOptions().locale,
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        localHours: instant.getHours(),
        localDay: instant.getDate(),
        formattedDate: new Intl.DateTimeFormat('pt-BR', {
          day: '2-digit', month: '2-digit', year: 'numeric',
        }).format(instant),
      }
    })
    const file = info.outputPath('d4-locale.json')
    await writeFile(file, JSON.stringify({ browserName, size, observed }, null, 2) + '\n', 'utf8')
    await info.attach('d4-locale', { path: file, contentType: 'application/json' })
    expect(observed.language).toBe('pt-BR')
    expect(observed.intlLocale).toBe('pt-BR')
    expect(observed.timeZone).toBe('America/Belem')
    expect(observed.localHours).toBe(0)
    expect(observed.localDay).toBe(21)
    expect(observed.formattedDate).toBe('21/11/2026')
    console.log(`D4 LOCALE ${browserName} ${size.width}: pt-BR, America/Belem OK`)
  })

  test(`D4 editor ${browserName} ${size.width}x${size.height}`, async ({ page }, info) => {
    await openVisualPage(page, visualPages[1], size)
    await page.getByRole('main').getByRole('button', { name: 'Texto livre', exact: true }).click()
    const sample = `D4 exemplo ficticio ${browserName} ${size.width}x${size.height}`
    await dateField(page).fill(dateA)
    await textField(page).fill(sample)
    await waitText(page, sample, dateA)
    await expect(textField(page)).toHaveValue(sample)
    const file = info.outputPath('d4-editor.json')
    await writeFile(file, JSON.stringify({ browserName, size, date: dateA,
      result: 'Navegacao e persistencia ficticia do texto livre aprovadas' }, null, 2) + '\n', 'utf8')
    await info.attach('d4-editor', { path: file, contentType: 'application/json' })
    console.log(`D4 EDITOR ${browserName} ${size.width}: navegacao/autosave OK`)
  })
}
