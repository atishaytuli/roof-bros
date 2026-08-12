// app/tailwind-plugins/component-tokens.js

/**
 * This plugin generates component-specific design tokens as Tailwind utility classes
 * PROPERLY USING the base design tokens as the source of truth
 */
module.exports = function ({ addComponents, theme }) {
  // Button component tokens
  const buttons = {
    '.btn': {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      // Use the token alias 'button' from borderRadius, or fall back to 'md'
      borderRadius: theme('borderRadius.button', theme('borderRadius.md')),
      fontWeight: theme('fontWeight.medium'),
      fontSize: theme('fontSize.base')[0],
      lineHeight: theme('fontSize.base')[1].lineHeight,
      // Use spacing tokens
      padding: `${theme('spacing.2')} ${theme('spacing.4')}`,
      transitionProperty: theme('transitionProperty.colors'),
      transitionTimingFunction: theme('transitionTimingFunction.DEFAULT'),
      transitionDuration: theme('transitionDuration.150'),
    },
    '.btn-primary': {
      // Use color tokens
      backgroundColor: theme('colors.primary.500'),
      color: theme('colors.white'),
      '&:hover': {
        backgroundColor: theme('colors.primary.600'),
      },
      '&:focus': {
        outline: 'none',
        // Use derived values based on existing tokens
        boxShadow: `0 0 0 3px ${theme('colors.primary.200')}`,
      },
      '&:disabled': {
        backgroundColor: theme('colors.primary.300'),
        cursor: 'not-allowed',
      },
    },
    '.btn-secondary': {
      backgroundColor: 'transparent',
      color: theme('colors.primary.600'),
      borderWidth: theme('borderWidth.DEFAULT'),
      borderColor: theme('colors.primary.500'),
      '&:hover': {
        backgroundColor: theme('colors.primary.50'),
      },
      '&:focus': {
        outline: 'none',
        boxShadow: `0 0 0 3px ${theme('colors.primary.200')}`,
      },
      '&:disabled': {
        color: theme('colors.primary.300'),
        borderColor: theme('colors.primary.200'),
        cursor: 'not-allowed',
      },
    },
    '.btn-sm': {
      fontSize: theme('fontSize.sm')[0],
      padding: `${theme('spacing.1')} ${theme('spacing.3')}`,
    },
    '.btn-lg': {
      fontSize: theme('fontSize.lg')[0],
      padding: `${theme('spacing.3')} ${theme('spacing.6')}`,
    },
  };

  // Card component tokens
  const cards = {
    '.card': {
      backgroundColor: theme('colors.white'),
      // Use the component-specific token, or fall back to a base token
      borderRadius: theme('borderRadius.card', theme('borderRadius.lg')),
      boxShadow: theme('boxShadow.card', theme('boxShadow.md')),
      overflow: 'hidden',
    },
    '.card-bordered': {
      borderWidth: theme('borderWidth.DEFAULT'),
      borderColor: theme('colors.neutral.200'),
    },
    '.card-header': {
      padding: theme('spacing.6'),
      borderBottomWidth: theme('borderWidth.DEFAULT'),
      borderColor: theme('colors.neutral.200'),
    },
    '.card-body': {
      padding: theme('spacing.6'),
    },
    '.card-footer': {
      padding: theme('spacing.6'),
      borderTopWidth: theme('borderWidth.DEFAULT'),
      borderColor: theme('colors.neutral.200'),
    },
  };

  // Form component tokens
  const forms = {
    '.form-input': {
      display: 'block',
      width: '100%',
      borderRadius: theme('borderRadius.input', theme('borderRadius.DEFAULT')),
      borderWidth: theme('borderWidth.DEFAULT'),
      borderColor: theme('colors.neutral.300'),
      padding: `${theme('spacing.2')} ${theme('spacing.3')}`,
      '&:focus': {
        outline: 'none',
        borderColor: theme('colors.primary.500'),
        boxShadow: `0 0 0 1px ${theme('colors.primary.500')}`,
      },
      '&:disabled': {
        backgroundColor: theme('colors.neutral.100'),
        borderColor: theme('colors.neutral.200'),
        cursor: 'not-allowed',
      },
    },
    '.form-label': {
      display: 'block',
      fontSize: theme('fontSize.sm')[0],
      fontWeight: theme('fontWeight.medium'),
      color: theme('colors.neutral.700'),
      marginBottom: theme('spacing.1'),
    },
    '.form-helper': {
      display: 'block',
      fontSize: theme('fontSize.sm')[0],
      color: theme('colors.neutral.500'),
      marginTop: theme('spacing.1'),
    },
    '.form-error': {
      display: 'block',
      fontSize: theme('fontSize.sm')[0],
      color: theme('colors.error'),
      marginTop: theme('spacing.1'),
    },
  };

  addComponents({ ...buttons, ...cards, ...forms });
};
