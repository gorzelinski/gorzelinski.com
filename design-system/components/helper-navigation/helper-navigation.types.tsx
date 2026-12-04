import type { Dictionary, Locale } from '@/types'

export type HelperNavigationProps = {
  ariaLabel: string
  lang: Locale
  logoAriaLabel: string
  themeDictionary: Dictionary['component']['themeSwitch']
}
