import type { ThemeOption } from './theme-switch.types'

import { Contrast, Moon, Sunny } from '../../icons'

export const THEME_OPTIONS = [
  { value: 'light', Icon: Sunny },
  { value: 'dark', Icon: Moon },
  { value: 'system', Icon: Contrast }
] as const satisfies readonly ThemeOption[]
