import type { MetaImageProps } from '@/types'

import { LINKS } from '@/constants'
import { getAbsoluteURL } from '@/lib'
import { token } from '@/styled-system/tokens'

export const MetaImage = ({
  title,
  subtitle,
  backgroundURL
}: MetaImageProps) => (
  <div
    style={{
      position: 'relative',
      display: 'flex',
      width: '100%',
      height: '100%',
      backgroundColor: token('colors.light.gray.900'),
      fontSize: '16px'
    }}
  >
    {backgroundURL && (
      // eslint-disable-next-line
      <img
        src={backgroundURL}
        alt=""
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '1200px',
          height: '630px',
          opacity: token('opacity.20')
        }}
      />
    )}
    <div
      style={{
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: token('spacing.m'),
        width: '100%',
        height: '100%',
        padding: '100px',
        textAlign: 'center'
      }}
    >
      {/* eslint-disable-next-line */}
      <img
        src={getAbsoluteURL(LINKS.logo)}
        style={{
          width: token('sizes.2xs'),
          height: token('sizes.2xs'),
          borderRadius: token('radii.circle')
        }}
      />
      <div
        style={{
          color: token('colors.light.gray.400'),
          fontSize: token('fontSizes.l'),
          fontWeight: token('fontWeights.medium'),
          lineHeight: token('lineHeights.l'),
          letterSpacing: token('letterSpacings.wide')
        }}
      >
        {subtitle}
      </div>
      <div
        style={{
          color: token('colors.light.gray.0'),
          fontSize: token('fontSizes.3xl'),
          fontWeight: token('fontWeights.bold'),
          lineHeight: token('lineHeights.3xl'),
          letterSpacing: token('letterSpacings.narrow')
        }}
      >
        {title}
      </div>
    </div>
  </div>
)
