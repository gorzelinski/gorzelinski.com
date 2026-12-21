import type { DetailsProps } from './details.types'

import { ChevronForward } from '../../icons'
import { DetailsContainer } from './details.styles'
import { Summary } from './summary'

export const Details = (props: DetailsProps) => {
  const {
    children,
    css: cssProp,
    open,
    summary,
    ...detailsVariantProps
  } = props

  return (
    <DetailsContainer css={cssProp} open={open} {...detailsVariantProps}>
      <Summary>
        {summary}
        <ChevronForward data-testid="chevron-forward" size="s" />
      </Summary>
      {children}
    </DetailsContainer>
  )
}
