import { expect, test } from './fixtures'

test.describe('Theme tests', () => {
  test('checks theme on the initial load (OS without preference)', async ({
    page,
    settingsPage
  }) => {
    await page.goto(settingsPage.link.home)

    await settingsPage.checkTheme('light')
  })

  test('checks theme on the initial load (OS dark)', async ({
    page,
    settingsPage
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(settingsPage.link.home)

    await settingsPage.checkTheme('dark')
  })

  test('checks theme on the initial load (OS light)', async ({
    page,
    settingsPage
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(settingsPage.link.home)

    await settingsPage.checkTheme('light')
  })

  test('follows OS changes in system mode', async ({ page, settingsPage }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(settingsPage.link.home)

    await settingsPage.checkTheme('light')

    await page.emulateMedia({ colorScheme: 'dark' })

    await settingsPage.checkTheme('dark')
  })

  test('checks an explicit theme that differs from the OS', async ({
    page,
    settingsPage
  }) => {
    await page.emulateMedia({ colorScheme: 'light' })
    await page.goto(settingsPage.link.home)

    await settingsPage.selectTheme('dark')

    await settingsPage.checkTheme('dark', 'dark')

    await page.emulateMedia({ colorScheme: 'dark' })
    await page.emulateMedia({ colorScheme: 'light' })

    await settingsPage.checkTheme('dark', 'dark')
  })

  test('checks if the theme persists after a reload', async ({
    page,
    settingsPage
  }) => {
    await page.goto(settingsPage.link.home)

    await settingsPage.selectTheme('dark')
    await page.reload()

    await settingsPage.checkTheme('dark', 'dark')
  })

  test('returns to the OS theme after selecting system', async ({
    page,
    settingsPage
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' })
    await page.goto(settingsPage.link.home)

    await settingsPage.selectTheme('light')

    await settingsPage.checkTheme('light', 'light')

    await settingsPage.selectTheme('system')
    await page.reload()

    await settingsPage.checkTheme('dark')
  })

  test('selects the theme with the keyboard', async ({
    page,
    settingsPage
  }) => {
    await page.goto(settingsPage.link.home)

    await settingsPage.themeRadio('system').focus()
    await page.keyboard.press('ArrowLeft')

    await settingsPage.checkTheme('dark', 'dark')
    await expect(settingsPage.themeRadio('dark')).toBeFocused()
  })

  test('checks if the theme persists after switching the language', async ({
    page,
    settingsPage
  }) => {
    await page.goto(settingsPage.link.home)

    await settingsPage.selectTheme('dark')
    await settingsPage.switchLanguage('pl')

    await settingsPage.checkTheme('dark', 'dark', 'pl')
  })
})
