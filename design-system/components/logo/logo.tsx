import type { LogoProps } from './logo.types'

import { LINKS } from '@/constants'
import { localizePath } from '@/lib'
import { ButtonLink } from '../../elements'

export const Logo = ({ ariaLabel, lang }: LogoProps) => {
  const initials = `MG`
  return (
    <ButtonLink
      variant="nav"
      underline
      align="left"
      href={localizePath(LINKS.home, lang)}
      aria-label={`${initials} - ${ariaLabel}`}
    >
      {initials}
    </ButtonLink>
  )
}
