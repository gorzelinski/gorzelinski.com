import type { CalloutProps } from './callout.types'

import { css } from '@/styled-system/css'
import { verticalRhythm } from '../../utils'
import { callout } from './callout.styles'
import { calloutIcon } from './callout-icon'
import { CalloutTitle } from './callout-title'

export const Callout = (props: CalloutProps) => {
  const { children, css: cssProp, title, ...calloutVariantProps } = props

  return (
    <div className={css(callout.raw(calloutVariantProps), cssProp)}>
      {calloutVariantProps.variant
        ? calloutIcon[calloutVariantProps.variant]
        : calloutIcon.info}
      {title ? (
        <CalloutTitle css={verticalRhythm.marginBottom.xs}>
          {title}
        </CalloutTitle>
      ) : null}
      {children}
    </div>
  )
}
