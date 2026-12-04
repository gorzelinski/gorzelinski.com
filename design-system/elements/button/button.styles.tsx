import { cva } from '@/styled-system/css'
import { sharedTransitionProperties } from '../../utils'

export const button = cva({
  base: {
    alignItems: 'center',
    gap: 's',
    padding: 's',
    fontFamily: 'heading',
    fontWeight: 'medium',
    letterSpacing: 'wide',
    textDecoration: 'none',
    transitionProperty: 'background-color, box-shadow, color',
    ...sharedTransitionProperties,
    cursor: 'pointer',
    _disabled: {
      cursor: 'not-allowed',
      pointerEvents: 'none'
    },
    '& > .icon': {
      flexShrink: 0
    }
  },
  variants: {
    display: {
      inlineFlex: {
        display: 'inline-flex'
      },
      inlineBlock: {
        display: 'inline-block'
      }
    },
    align: {
      left: {
        marginLeft: '-s'
      },
      right: {
        marginRight: '-s'
      },
      none: {
        margin: '0'
      }
    },
    size: {
      l: {
        fontSize: {
          base: 's',
          md: 'm',
          lg: 'l',
          '2xl': 'xl'
        },
        lineHeight: {
          base: 's',
          md: 'm',
          lg: 'l',
          '2xl': 'xl'
        }
      },
      m: {
        fontSize: {
          base: '2xs',
          md: 'xs',
          lg: 's',
          '2xl': 'm'
        },
        lineHeight: {
          base: '2xs',
          md: 'xs',
          lg: 's',
          '2xl': 'm'
        }
      },
      s: {
        fontSize: {
          base: '4xs',
          md: '3xs',
          lg: '2xs',
          '2xl': 'xs'
        },
        lineHeight: {
          base: '4xs',
          md: '3xs',
          lg: '2xs',
          '2xl': 'xs'
        }
      }
    },
    variant: {
      primary: {
        backgroundColor: 'primary.400',
        color: 'gray.900',
        _hover: {
          backgroundColor: 'primary.300'
        },
        _focus: {
          backgroundColor: 'primary.300'
        },
        _focusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _hasFocusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _active: {
          backgroundColor: 'primary.100'
        },
        _disabled: {
          backgroundColor: 'gray.800',
          color: 'gray.400'
        }
      },
      outline: {
        border: 'primary.regular',
        backgroundColor: 'gray.900',
        color: 'primary.400',
        _hover: {
          backgroundColor: 'primary.400',
          color: 'gray.900'
        },
        _focus: {
          backgroundColor: 'primary.400',
          color: 'gray.900'
        },
        _focusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _hasFocusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _active: {
          backgroundColor: 'primary.100',
          color: 'gray.900'
        },
        _disabled: {
          border: 'gray.regular',
          color: 'gray.400'
        }
      },
      text: {
        color: 'primary.400',
        _hover: {
          color: 'primary.300'
        },
        _focus: {
          color: 'primary.300'
        },
        _focusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _hasFocusVisible: {
          outline: 'primary.regular',
          outlineOffset: '2xs'
        },
        _active: {
          color: 'primary.100'
        },
        _disabled: {
          color: 'gray.400'
        }
      },
      nav: {
        position: 'relative',
        color: 'gray.400',
        _hover: {
          color: 'gray.100'
        },
        _focus: {
          color: 'gray.100'
        },
        _focusVisible: {
          outline: 'gray.regular',
          outlineOffset: '2xs'
        },
        _hasFocusVisible: {
          outline: 'gray.regular',
          outlineOffset: '2xs'
        },
        _active: {
          color: 'gray.50'
        },
        '&.active-subtle': {
          color: 'gray.50',
          '-webkit-text-stroke-width': 'token(spacing.4xs)'
        },
        '&.active': {
          color: 'gray.50',
          '-webkit-text-stroke-width': 'token(spacing.4xs)'
        },
        _hasChecked: {
          color: 'gray.50',
          '-webkit-text-stroke-width': 'token(spacing.4xs)'
        },
        _disabled: {
          color: 'gray.500'
        }
      },
      icon: {
        backgroundColor: 'gray.800',
        color: 'gray.400',
        _hover: {
          backgroundColor: 'gray.700',
          color: 'gray.300'
        },
        _focus: {
          backgroundColor: 'gray.700',
          color: 'gray.300'
        },
        _focusVisible: {
          outline: 'gray.regular',
          outlineOffset: '2xs'
        },
        _hasFocusVisible: {
          outline: 'gray.regular',
          outlineOffset: '2xs'
        },
        _active: {
          backgroundColor: 'gray.500',
          color: 'gray.100'
        },
        _hasChecked: {
          backgroundColor: 'gray.900',
          color: 'gray.50',
          boxShadow: 'neumorphism.closest'
        },
        _disabled: {
          backgroundColor: 'gray.900',
          color: 'gray.500'
        }
      }
    },
    width: {
      auto: {
        justifyContent: 'space-between',
        width: 'auto'
      },
      responsive: {
        base: {
          justifyContent: 'center',
          width: '100%'
        },
        md: {
          justifyContent: 'space-between',
          width: 'auto'
        }
      },
      stretch: {
        justifyContent: 'center',
        width: '100%'
      }
    },
    transition: {
      moveIconForward: {
        '& > .icon': {
          transform: 'translateX(0px)',
          transitionProperty: 'transform',
          transitionDuration: 'natural',
          transitionTimingFunction: 'easeInOut'
        },
        _hover: {
          '& > .icon': {
            transform: 'translateX(token(spacing.s))'
          }
        },
        _active: {
          '& > .icon': {
            transform: 'translateX(calc(2 * token(spacing.s)))'
          }
        }
      },
      moveIconBackward: {
        '& > .icon': {
          transform: 'translateX(0px)',
          transitionProperty: 'transform',
          transitionDuration: 'natural',
          transitionTimingFunction: 'easeInOut'
        },
        _hover: {
          '& > .icon': {
            transform: 'translateX(calc(-1 * token(spacing.s)))'
          }
        },
        _active: {
          '& > .icon': {
            transform: 'translateX(calc(-2 * token(spacing.s)))'
          }
        }
      }
    },
    animation: {
      wobbleIcon: {
        _hover: {
          '& > .icon': {
            animation: 'wobbling',
            _motionReduce: { animation: 'none' }
          }
        }
      },
      bounceIcon: {
        _hover: {
          '& > .icon': {
            animation: 'bouncing',
            _motionReduce: { animation: 'none' }
          }
        }
      }
    },
    underline: {
      true: {
        '&:is(:hover, :focus-visible, .active):after': {
          transform: 'scaleX(1)',
          transformOrigin: 'bottom left'
        },
        _after: {
          content: '""',
          position: 'absolute',
          left: '0',
          bottom: '0',
          width: '100%',
          height: '2px',
          backgroundColor: 'gray.50',
          transform: 'scaleX(0)',
          transformOrigin: 'bottom right',
          transitionProperty: 'transform, background-color',
          transitionDuration: 'natural',
          transitionTimingFunction: 'easeOut'
        }
      }
    }
  },
  defaultVariants: {
    display: 'inlineFlex',
    variant: 'primary',
    size: 'm',
    width: 'auto'
  },
  compoundVariants: [
    {
      variant: ['primary', 'outline', 'text'],
      css: {
        borderRadius: 's'
      }
    },
    {
      variant: 'nav',
      css: {
        borderRadius: 'none'
      }
    },
    {
      variant: 'icon',
      css: {
        borderRadius: 'circle'
      }
    }
  ]
})
