// ESLint flat config — destrava `npm run lint` (ESLint 10+ exige formato flat).
// Usa a config flat oficial do eslint-config-expo e ajusta paths do projeto:
// - ignora builds, mocks nativos e caches
// - trata arquivos .web.* como frontend web
// - adiciona globals de testes (Jest) para __tests__/
const expoFlat = require('eslint-config-expo/flat');
const { defineConfig } = require('eslint/config');
const globals = require('globals');

module.exports = defineConfig([
  ...expoFlat,

  // Fixa a versão do React para evitar detectReactVersion() —
  // eslint-plugin-react@7.37.5 chama context.getFilename() (removido no
  // ESLint 10) ao detectar versão, o que quebra a regra. Pin em 19.1.0
  // (versão instalada do react). Manter atualizado se subir de major.
  {
    settings: {
      react: { version: '19.1.0' },
    },
  },

  // Globals de ambiente de teste para arquivos em __tests__/ e jest.setup
  {
    files: ['__tests__/**/*.{ts,tsx,js,jsx}', 'jest.setup.{js,ts}'],
    languageOptions: {
      globals: {
        ...globals.jest,
        ...globals.node,
      },
    },
  },

  // Scripts de automação locais (Node/CommonJS): __dirname, Buffer etc.
  {
    files: ['scripts/**/*.{js,mjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },

  // Ignorar artefatos de build, caches e pastas não relevantes ao lint
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      '.expo/**',
      '.idea/**',
      'android/**',
      'ios/**',
      'web-build/**',
      '__tests__/__mocks__/**',
      '*.config.js',
      'metro.config.js',
      'babel.config.js',
    ],
  },
]);
