module.exports = {
  preset: 'jest-expo',
  setupFilesAfterEnv: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(' +
      '(jest-)?react-native' +
      '|@react-native(-community)?' +
      '|expo(nent)?' +
      '|@expo(nent)?/.*' +
      '|expo-modules-core' +
      '|expo-font' +
      '|expo-asset' +
      '|expo-constants' +
      '|expo-file-system' +
      '|expo-image' +
      '|@expo-google-fonts/.*' +
      '|react-navigation' +
      '|@react-navigation/.*' +
      '|@unimodules/.*' +
      '|unimodules' +
      '|sentry-expo' +
      '|native-base' +
      '|react-native-svg' +
      '|react-native-paper' +
      '|react-native-element-dropdown' +
      '|react-native-vector-icons' +
      '|react-native-reanimated' +
      '|react-native-worklets' +
      '|@gorhom/.*' +
      '|lucide-react-native' +
      '|msw' +
      '|@bundled-es-modules/.*' +
      '|outvariant' +
      '|strict-event-emitter' +
      '|headers-polyfill' +
      ')/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}'],
  forceExit: true,
  collectCoverageFrom: [
    'src/components/ui/**/*.{ts,tsx}',
    'src/utils/**/*.{ts,tsx}',
    'src/store/**/*.{ts,tsx}',
    '!src/components/ui/index.ts',
    '!src/mocks/**',
  ],
  coverageThreshold: {
    global: {
      statements: 60,
      branches: 50,
      functions: 60,
      lines: 60,
    },
  },
};
