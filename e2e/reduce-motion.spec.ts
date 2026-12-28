import { expect, test } from './fixtures'

test.describe('Reduce motion tests', () => {
  test("checks the 'reduce' motion setting", async ({ page, settingsPage }) => {
    const dictionary = await settingsPage.getDictionary('en')

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(settingsPage.link.home)

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      dictionary.page.home.landing.typewriter.create
    )
  })

  test("checks the 'no-preference' motion setting", async ({
    page,
    settingsPage
  }) => {
    const dictionary = await settingsPage.getDictionary('en')

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto(settingsPage.link.home)

    await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(
      dictionary.page.home.landing.typewriter.create
    )
  })

  test('updates the typewriter when the motion preference changes', async ({
    page,
    settingsPage
  }) => {
    const dictionary = await settingsPage.getDictionary('en')
    const heading = page.getByRole('heading', { level: 1 })
    const finalText = dictionary.page.home.landing.typewriter.create

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto(settingsPage.link.home)
    await expect(heading).toHaveText(finalText)

    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await expect(heading).not.toHaveText(finalText)

    await page.emulateMedia({ reducedMotion: 'reduce' })
    await expect(heading).toHaveText(finalText)
  })
})
