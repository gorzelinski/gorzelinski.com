import { defineSemanticTokens } from '@pandacss/dev'

import { tokens } from './tokens'

const lightDark = (palette: keyof typeof tokens.colors.light) =>
  Object.fromEntries(
    Object.keys(tokens.colors.light[palette]).map((shade) => [
      shade,
      {
        value: `light-dark({colors.light.${palette}.${shade}}, {colors.dark.${palette}.${shade}})`
      }
    ])
  )

export const semanticTokens = defineSemanticTokens({
  colors: {
    primary: lightDark('blue'),
    gray: lightDark('gray'),
    danger: lightDark('red'),
    warning: lightDark('orange'),
    success: lightDark('green')
  },
  sizes: {
    lineLength: {
      value: '720px'
    },
    scrollbar: {
      width: {
        value: '{spacing.s}'
      },
      height: {
        value: '{spacing.s}'
      }
    }
  },
  spacing: {
    verticalRhythm: {
      l: {
        base: {
          value: '{lineHeights.xs}'
        },
        md: {
          value: '{lineHeights.s}'
        },
        lg: {
          value: '{lineHeights.m}'
        },
        '2xl': {
          value: '{lineHeights.l}'
        }
      },
      m: {
        base: {
          value: '{lineHeights.2xs}'
        },
        md: {
          value: '{lineHeights.xs}'
        },
        lg: {
          value: '{lineHeights.s}'
        },
        '2xl': {
          value: '{lineHeights.m}'
        }
      },
      s: {
        base: {
          value: '{lineHeights.3xs}'
        },
        md: {
          value: '{lineHeights.2xs}'
        },
        lg: {
          value: '{lineHeights.xs}'
        },
        '2xl': {
          value: '{lineHeights.s}'
        }
      },
      xs: {
        base: {
          value: '{lineHeights.4xs}'
        },
        md: {
          value: '{lineHeights.3xs}'
        },
        lg: {
          value: '{lineHeights.2xs}'
        },
        '2xl': {
          value: '{lineHeights.xs}'
        }
      }
    }
  },
  fonts: {
    heading: {
      value: '{fonts.sans}'
    },
    body: {
      value: '{fonts.serif}'
    },
    code: {
      value: '{fonts.mono}'
    }
  },
  shadows: {
    neumorphism: {
      closest: {
        value:
          '1px 1px 2px light-dark(#d5d5d5, #0a0a0b), -1px -1px 2px light-dark(#ffffff, #121415)'
      },
      closer: {
        value:
          '2px 2px 4px light-dark(#d5d5d5, #0a0a0b), -2px -2px 4px light-dark(#ffffff, #121415)'
      },
      close: {
        value:
          '4px 4px 8px light-dark(#d5d5d5, #0a0a0b), -4px -4px 8px light-dark(#ffffff, #121415)'
      },
      far: {
        value:
          '8px 8px 16px light-dark(#d5d5d5, #0a0a0b), -8px -8px 16px light-dark(#ffffff, #121415)'
      },
      farther: {
        value:
          '12px 12px 24px light-dark(#d5d5d5, #0a0a0b), -12px -12px 24px light-dark(#ffffff, #121415)'
      }
    }
  }
})
