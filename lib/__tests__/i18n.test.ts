import { describe, expect, it } from 'vitest'

import {
  createLocaleWithTerritory,
  delocalizePath,
  getLocaleDisplayName,
  getLocaleFromPath,
  isDefaultLocale,
  localizeFileName,
  localizePath,
  localizeSlug
} from '../i18n'

describe('i18n', () => {
  describe('isDefaultLocale()', () => {
    it('returns true if locale is default', () => {
      expect(isDefaultLocale('en')).toBe(true)
    })

    it('returns false if locale is not default', () => {
      expect(isDefaultLocale('pl')).toBe(false)
    })

    it('should return false if locale is not default and default locale is provided', () => {
      expect(isDefaultLocale('pl', 'en')).toBe(false)
    })
  })

  describe('getLocaleFromPath()', () => {
    it('returns the locale from the path prefix', () => {
      expect(getLocaleFromPath('/pl')).toBe('pl')
      expect(getLocaleFromPath('/pl/blog/')).toBe('pl')
      expect(getLocaleFromPath('/en/about')).toBe('en')
    })

    it('returns the default locale for paths without a prefix', () => {
      expect(getLocaleFromPath('/')).toBe('en')
      expect(getLocaleFromPath('/blog/missing')).toBe('en')
      expect(getLocaleFromPath('/plants')).toBe('en')
    })
  })

  describe('localizePath()', () => {
    it('returns only the root path if the locale is the default', () => {
      expect(localizePath('/', 'en')).toBe('/')
    })

    it('returns the whole path if the locale is the default', () => {
      expect(localizePath('/en/path/to/blog/', 'en')).toBe('/en/path/to/blog/')
    })

    it('returns the whole path if the locale is the default and the default locale is provided', () => {
      expect(localizePath('/en/path/to/blog/', 'en', 'en')).toBe(
        '/en/path/to/blog/'
      )
    })

    it('returns only the path if the locale is the default and the default locale is provided', () => {
      expect(localizePath('/', 'pl', 'pl')).toBe('/')
    })

    it('returns path + locale if the locale is not the default and is in the path', () => {
      expect(localizePath('/pl', 'pl')).toBe('/pl')
    })

    it('returns path + locale if the locale is not the default and is not in the path', () => {
      expect(localizePath('/', 'pl')).toBe('/pl/')
    })

    it('returns path + locale if the locale is not the default and the default locale is provided', () => {
      expect(localizePath('/', 'pl', 'en')).toBe('/pl/')
    })
  })

  describe('localizeSlug()', () => {
    it('builds a slug for the default locale without a prefix', () => {
      expect(localizeSlug('/blog/', 'my-post', 'en')).toBe('/blog/my-post/')
    })

    it('builds a slug with a locale prefix for a non-default locale', () => {
      expect(localizeSlug('/blog/', 'my-post', 'pl')).toBe('/pl/blog/my-post/')
    })

    it('builds a portfolio slug', () => {
      expect(localizeSlug('/portfolio/', 'my-project', 'pl')).toBe(
        '/pl/portfolio/my-project/'
      )
    })

    it('returns the page path unchanged when the slug is empty', () => {
      expect(localizeSlug('/uses/', '', 'en')).toBe('/uses/')
    })

    it('localizes the page path when the slug is empty', () => {
      expect(localizeSlug('/uses/', '', 'pl')).toBe('/pl/uses/')
    })
  })

  describe('delocalizePath()', () => {
    it('removes locale prefix from path', () => {
      expect(delocalizePath('/pl/', 'pl')).toBe('/')
      expect(delocalizePath('/pl', 'pl')).toBe('/')
      expect(delocalizePath('/en/about/', 'en')).toBe('/about/')
    })

    it('does not remove locale-like segments elsewhere in the path', () => {
      expect(delocalizePath('/blog/en/post/', 'en')).toBe('/blog/en/post/')
      expect(delocalizePath('/english/', 'en')).toBe('/english/')
    })
  })

  describe('localizeFileName()', () => {
    it('returns "index" file name without locale prefix if locale is default', () => {
      expect(localizeFileName('index', 'mdx', 'en')).toBe('index.mdx')
    })

    it('returns "index" file name with locale prefix if locale is not default', () => {
      expect(localizeFileName('index', 'mdx', 'pl')).toBe('index.pl.mdx')
    })

    it('returns file name with locale prefix if locale is not default and file name is provided', () => {
      expect(localizeFileName('about', 'mdx', 'pl')).toBe('about.pl.mdx')
    })

    it('returns file name with locale prefix if locale is not default and file name and extension are provided', () => {
      expect(localizeFileName('about', 'md', 'pl')).toBe('about.pl.md')
    })
  })

  describe('createLocaleWithTerritory()', () => {
    it('returns english locale with territory', () => {
      expect(createLocaleWithTerritory('en')).toBe('en_US')
    })

    it('returns polish locale with territory', () => {
      expect(createLocaleWithTerritory('pl')).toBe('pl_PL')
    })
  })

  describe('getLocaleDisplayName()', () => {
    it('returns a capitalized human-readable locale name (English)', () => {
      expect(getLocaleDisplayName('en')).toBe('English')
    })

    it('returns a capitalized human-readable locale name (Polish)', () => {
      expect(getLocaleDisplayName('pl')).toBe('Polski')
    })
  })
})
