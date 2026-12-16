// A raw value lives in the tokens and nowhere else.
const config = {
  plugins: ['stylelint-declaration-strict-value'],
  rules: {
    'scale-unlimited/declaration-strict-value': [
      [
        '/color$/',
        'fill',
        'stroke',
        '/^background/',
        '/^border/',
        '/^outline/',
        '/^font/',
        'line-height',
        'letter-spacing',
        'word-spacing',
        '/^margin/',
        '/^padding/',
        '/gap$/',
        '/width$/',
        '/height$/',
        'box-shadow',
        'opacity',
        'z-index',
        '/^transition/',
        '/^--/',
      ],
      {
        expandShorthand: true,
        ignoreValues: {
          '': ['/^(0|auto|none|inherit|transparent|currentColor|solid|inset|bold|100%)$/'],
          // The order within one block; what lies over the page has a token.
          'z-index': ['/^-?\\d$/'],
        },
      },
    ],
    // What the rule above lets through inside a function.
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'hwb',
      'lab',
      'lch',
      'oklab',
      'oklch',
    ],
    // A length in em goes with its own type, and a media query cannot read a token.
    'unit-disallowed-list': [
      ['px', 'rem', 'ms', 's'],
      { ignoreMediaFeatureNames: { px: ['width', 'height'] } },
    ],
  },
  overrides: [
    {
      files: ['src/ds/atoms/tokens.css'],
      rules: {
        'scale-unlimited/declaration-strict-value': null,
        'color-no-hex': null,
        'unit-disallowed-list': null,
      },
    },
  ],
}

export default config
