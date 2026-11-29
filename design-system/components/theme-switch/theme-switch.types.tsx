import type { ComponentType } from 'react'

import type { Dictionary, ThemePreference } from '@/types'

export type ThemeSwitchProps = {
  dictionary: Dictionary['component']['themeSwitch']
}

export type ThemeOption = {
  value: ThemePreference
  Icon: ComponentType
}
