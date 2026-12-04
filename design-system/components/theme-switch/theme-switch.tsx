'use client'
import type { ThemeSwitchProps } from './theme-switch.types'

import { useTheme } from '@/hooks'
import { ButtonLabel, Fieldset, Legend, Radio, Span } from '../../elements'
import { THEME_OPTIONS } from './theme-switch.constants'
import { themeSegment, themeSwitch } from './theme-switch.styles'

export const ThemeSwitch = ({ dictionary }: ThemeSwitchProps) => {
  const { theme, setTheme } = useTheme()

  return (
    <Fieldset css={themeSwitch}>
      <Legend srOnly>{dictionary.legend}</Legend>
      {THEME_OPTIONS.map(({ value, Icon }) => (
        <ButtonLabel
          key={value}
          variant="icon"
          title={dictionary[value]}
          css={themeSegment.raw({ value })}
        >
          <Radio
            srOnly
            name="theme"
            value={value}
            checked={theme === value}
            onChange={() => setTheme(value)}
          />
          <Icon />
          <Span srOnly>{dictionary[value]}</Span>
        </ButtonLabel>
      ))}
    </Fieldset>
  )
}
