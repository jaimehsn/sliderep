// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
  },
  {
    // Text follows the system font size only up to a limit (change responsive-review):
    // screens take Text / TextInput from the shared module, never straight from react-native.
    ignores: ['components/text.tsx'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'react-native',
              importNames: ['Text', 'TextInput'],
              message: "Import Text / TextInput from '@/components/text' (it caps font scaling).",
            },
          ],
        },
      ],
    },
  },
  {
    // One text style per role (change design-system-unification): screens set text with a style from
    // constants/theme.ts (`...text.label`), never by hand. The judging screen (Ghost design) and My QR
    // keep their own.
    files: ['app/**/*.{ts,tsx}', 'components/**/*.{ts,tsx}'],
    ignores: [
      'app/my-qr.tsx',
      'components/judge/judge-header.tsx',
      'components/judge/exercise-name.tsx',
      'components/judge/swipe-band.tsx',
      'components/judge/count-readout.tsx',
      'components/judge/count-size.ts',
      'components/judge/side-rails.tsx',
      'components/judge/round-pips.tsx',
    ],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector: 'Property[key.name=/^(fontFamily|fontSize|letterSpacing|lineHeight)$/]',
          message: 'Set text with a style from constants/theme.ts (...text.*), not by hand.',
        },
      ],
    },
  },
]);
