import type { Dictionary, Locale } from '@/types'

import { expect, type SettingsPage, test } from './fixtures'

type InitialLanguageConfig = {
  name: string
  locale: string
  lang: Locale
}

type I18nPageConfig = {
  name: string
  url: (settingsPage: SettingsPage) => string
  getTitle: (
    dictionary: Dictionary,
    settingsPage: SettingsPage,
    lang: Locale
  ) => Promise<string> | string
  getHeading: (dictionary: Dictionary, lang: Locale) => string
}

test.describe('I18n tests', () => {
  test.describe('locale routing', () => {
    test('redirects a first-time Polish visitor and preserves the query', async ({
      request
    }) => {
      const response = await request.get('/blog/?query=world', {
        headers: { 'accept-language': 'pl-PL,pl;q=0.9,en;q=0.8' },
        maxRedirects: 0
      })

      expect(response.status()).toBe(307)
      const location = new URL(response.headers().location, response.url())
      expect(location.pathname).toBe('/pl/blog/')
      expect(location.search).toBe('?query=world')
      expect(response.headers()['set-cookie']).toMatch(
        /locale=pl;.*samesite=strict/i
      )
    })

    test('rewrites an unprefixed English route after a visit', async ({
      request
    }) => {
      const response = await request.get('/blog/?query=world', {
        headers: {
          'accept-language': 'pl-PL,pl;q=0.9',
          cookie: 'locale=pl'
        },
        maxRedirects: 0
      })

      expect(response.status()).toBe(200)
      expect(response.headers().location).toBeUndefined()
      expect(response.headers()['set-cookie']).toMatch(
        /locale=en;.*samesite=strict/i
      )
      expect(await response.text()).toContain('world')
    })

    test('redirects the explicit default locale and keeps the query', async ({
      request
    }) => {
      const response = await request.get('/en/blog/?query=world', {
        maxRedirects: 0
      })

      expect(response.status()).toBe(307)
      const location = new URL(response.headers().location, response.url())
      expect(location.pathname).toBe('/blog/')
      expect(location.search).toBe('?query=world')
      expect(response.headers()['set-cookie']).toMatch(
        /locale=en;.*samesite=strict/i
      )
    })

    test('passes localized routes and static assets through', async ({
      request
    }) => {
      const localized = await request.get('/pl/about/', { maxRedirects: 0 })
      expect(localized.status()).toBe(200)
      expect(localized.headers()['set-cookie']).toMatch(
        /locale=pl;.*samesite=strict/i
      )

      const asset = await request.get('/images/logo.png', { maxRedirects: 0 })
      expect(asset.status()).toBe(200)
      expect(asset.headers()['content-type']).toContain('image/png')
      expect(asset.headers()['set-cookie']).toBeUndefined()
    })
  })

  test.describe('server-rendered language switch', () => {
    test.use({ javaScriptEnabled: false })

    for (const [path, active, inactive] of [
      ['/about/', 'English', 'Polski'],
      ['/pl/about/', 'Polski', 'English']
    ]) {
      test(`marks the current language on ${path}`, async ({ page }) => {
        await page.goto(path)

        await expect(page.getByRole('link', { name: active })).toHaveClass(
          /(?:^|\s)active(?:\s|$)/
        )
        await expect(
          page.getByRole('link', { name: inactive })
        ).not.toHaveClass(/(?:^|\s)active(?:\s|$)/)
      })
    }

    for (const [path, name, className] of [
      ['/blog/', 'Blog', 'active'],
      ['/blog/hello-world/', 'Blog', 'active-subtle']
    ]) {
      test(`marks the navigation link on ${path}`, async ({ page }) => {
        await page.goto(path)

        const navigation = page
          .getByRole('navigation', { name: 'Main navigation' })
          .first()
        await expect(navigation.getByRole('link', { name })).toHaveClass(
          new RegExp(`(?:^|\\s)${className}(?:\\s|$)`)
        )
      })
    }
  })

  test.describe('client-side navigation', () => {
    test('updates the active language when switching languages', async ({
      page,
      settingsPage
    }) => {
      const english = page.getByRole('link', { name: 'English' })
      const polish = page.getByRole('link', { name: 'Polski' })
      const activeClass = /(?:^|\s)active(?:\s|$)/

      await page.goto('/about/')
      await expect(english).toHaveClass(activeClass)
      await expect(polish).not.toHaveClass(activeClass)

      await settingsPage.switchLanguage('pl')
      await expect(polish).toHaveClass(activeClass)
      await expect(english).not.toHaveClass(activeClass)

      await settingsPage.switchLanguage('en')
      await expect(english).toHaveClass(activeClass)
      await expect(polish).not.toHaveClass(activeClass)
    })

    test('updates exact and subtle navigation states after hydration', async ({
      page
    }) => {
      await page.goto('/blog/hello-world/')

      const navigation = page
        .getByRole('navigation', { name: 'Main navigation' })
        .filter({ visible: true })
      const blog = navigation.getByRole('link', { name: 'Blog' })
      const about = navigation.getByRole('link', { name: 'About' })
      const activeClass = /(?:^|\s)active(?:\s|$)/
      const subtleClass = /(?:^|\s)active-subtle(?:\s|$)/

      await expect(blog).toHaveClass(subtleClass)
      await expect(blog).not.toHaveClass(activeClass)
      await blog.click()
      await expect(blog).toHaveClass(activeClass)
      await expect(blog).not.toHaveClass(subtleClass)
      await about.click()
      await expect(about).toHaveClass(activeClass)
      await expect(blog).not.toHaveClass(activeClass)
    })
  })

  const initialLanguages: InitialLanguageConfig[] = [
    {
      name: 'English',
      locale: 'en-US',
      lang: 'en'
    },
    {
      name: 'Polish',
      locale: 'pl-PL',
      lang: 'pl'
    }
  ]

  initialLanguages.forEach((initialLanguage) => {
    test.describe(`initial language (${initialLanguage.name})`, () => {
      test.use({ locale: initialLanguage.locale })

      test(`checks the initial language when the browser is set to ${initialLanguage.name}`, async ({
        page,
        settingsPage
      }) => {
        await page.goto(settingsPage.link.home)

        await expect(page).toHaveURL(
          await settingsPage.getAbsoluteURL('/', initialLanguage.lang)
        )
      })
    })
  })

  const i18nPages: I18nPageConfig[] = [
    {
      name: 'home page',
      url: ({ link }) => link.home,
      getTitle: ({ page }) => page.home.metadata.title,
      getHeading: ({ page }) => page.home.landing.typewriter.create
    },
    {
      name: 'portfolio page',
      url: ({ link }) => link.portfolio,
      getTitle: async ({ page }, settingsPage, lang) =>
        settingsPage.getTemplateTitle(page.portfolio.metadata.title, lang),
      getHeading: ({ page }, lang) =>
        lang === 'en' ? page.portfolio.heading : page.portfolio.metadata.title
    },
    {
      name: 'portfolio project page',
      url: ({ link }) => `${link.portfolio}an-lam/`,
      getTitle: async (_, settingsPage, lang) => {
        const title =
          lang === 'en' ? 'An-lam—Business Website' : 'An-lam — strona firmowa'
        return settingsPage.getTemplateTitle(title, lang)
      },
      getHeading: (_, lang) =>
        lang === 'en' ? 'An-lam—Business Website' : 'An-lam — strona firmowa'
    },
    {
      name: 'about page',
      url: ({ link }) => link.about,
      getTitle: async ({ page }, settingsPage, lang) =>
        settingsPage.getTemplateTitle(page.about.metadata.title, lang),
      getHeading: ({ page }) => page.about.heading
    },
    {
      name: 'blog page',
      url: ({ link }) => link.blog,
      getTitle: async ({ page }, settingsPage, lang) =>
        settingsPage.getTemplateTitle(page.blog.metadata.title, lang),
      getHeading: ({ page }) => page.blog.heading
    },
    {
      name: 'blog post page',
      url: ({ link }) => `${link.blog}hello-world/`,
      getTitle: async (_, settingsPage, lang) =>
        settingsPage.getTemplateTitle(
          lang === 'en' ? 'Hello… World?' : 'Hello… world?',
          lang
        ),
      getHeading: (_, lang) =>
        lang === 'en' ? 'Hello… World?' : 'Hello… world?'
    },
    {
      name: 'uses page',
      url: ({ link }) => link.uses,
      getTitle: async ({ page }, settingsPage, lang) =>
        settingsPage.getTemplateTitle(page.uses.metadata.title, lang),
      getHeading: ({ page }) => page.uses.metadata.title
    },
    {
      name: 'subscription confirmed page',
      url: ({ link }) => link.subscriptionConfirmed,
      getTitle: async ({ page }, settingsPage, lang) =>
        settingsPage.getTemplateTitle(
          page.subscriptionConfirmed.metadata.title,
          lang
        ),
      getHeading: ({ page }) => page.subscriptionConfirmed.heading
    }
  ]

  test.describe('language switching by page', () => {
    i18nPages.forEach((i18nPage) => {
      test(i18nPage.name, async ({ page, settingsPage }) => {
        const en = await settingsPage.getDictionary('en')
        const pl = await settingsPage.getDictionary('pl')

        if (i18nPage.name === 'home page') {
          await page.emulateMedia({ reducedMotion: 'reduce' })
        }

        await page.goto(i18nPage.url(settingsPage))

        await expect(page).not.toHaveURL(/en/g)
        await settingsPage.checkI18nTags('en')
        await expect(page).toHaveTitle(
          await i18nPage.getTitle(en, settingsPage, 'en')
        )
        await expect(settingsPage.heading).toHaveText(
          i18nPage.getHeading(en, 'en')
        )

        await settingsPage.switchLanguage('pl')

        await expect(page).toHaveURL(/pl/g)
        await settingsPage.checkI18nTags('pl')
        await expect(page).toHaveTitle(
          await i18nPage.getTitle(pl, settingsPage, 'pl')
        )
        await expect(settingsPage.heading).toHaveText(
          i18nPage.getHeading(pl, 'pl')
        )
      })
    })
  })
})
