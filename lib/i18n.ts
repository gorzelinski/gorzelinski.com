import type { Locale, Pages } from '@/types'

import { i18n } from '@/i18n.config'
import { capitalize } from './string'

export function isDefaultLocale(
  locale: Locale,
  defaultLocale: Locale = i18n.defaultLocale
): boolean {
  return locale === defaultLocale
}

export function getLocaleFromPath(path: string): Locale {
  const locale = i18n.locales.find(
    (locale) => path === `/${locale}` || path.startsWith(`/${locale}/`)
  )

  return locale ?? i18n.defaultLocale
}

export function localizePath(
  path: string,
  locale: Locale,
  defaultLocale: Locale = i18n.defaultLocale
): string {
  if (isDefaultLocale(locale, defaultLocale)) {
    return path
  }

  const [_, base] = path.split(`/`)
  if (base === locale) return path

  return `/${locale}${path}`
}

export function localizeSlug(
  page: Pages,
  slug: string,
  locale: Locale
): string {
  const path = slug ? `${page}${slug}/` : page

  return localizePath(path, locale)
}

export function delocalizePath(path: string, locale: Locale): string {
  const prefix = `/${locale}`

  if (path === prefix) return '/'
  if (path.startsWith(`${prefix}/`)) return path.slice(prefix.length)
  return path
}

export function localizeFileName(
  fileName: string,
  extension: string,
  locale: Locale
) {
  return `${fileName}${
    isDefaultLocale(locale) ? '' : `.${locale}`
  }.${extension}`
}

export function createLocaleWithTerritory(lang: Locale) {
  const locale = new Intl.Locale(lang, {
    region: i18n.region[lang]
  })

  return locale.baseName.replace('-', '_')
}

export function getLocaleDisplayName(locale: Locale) {
  return capitalize(
    new Intl.DisplayNames(locale, {
      type: 'language'
    }).of(locale)!
  )
}
