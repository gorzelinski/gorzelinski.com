import { defineConfig } from '@pandacss/dev'

import { globalCss, keyframes, semanticTokens, tokens } from './theme'

export default defineConfig({
  presets: ['@pandacss/preset-base', '@pandacss/preset-panda'],
  preflight: true,
  include: [
    './design-system/**/*.{ts,tsx,js,jsx}',
    './app/**/*.{ts,tsx,js,jsx}'
  ],
  jsxFramework: 'react',
  exclude: [],
  conditions: {
    extend: {
      hasChecked: '&:has(:checked)',
      hasFocusVisible: '&:has(:focus-visible)',
      userValid: '&:user-valid',
      userInvalid: '&:user-invalid',
      peerUserValid: '.peer:user-valid ~ &',
      peerUserInvalid: '.peer:user-invalid ~ &'
    }
  },
  globalCss,
  theme: {
    tokens,
    semanticTokens,
    extend: {
      keyframes
    }
  },
  outdir: 'styled-system'
})
