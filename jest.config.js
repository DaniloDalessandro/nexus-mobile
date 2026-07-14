module.exports = {
  preset: 'jest-expo',
  setupFilesAfterFramework: undefined,
  setupFiles: ['./jest.setup.js'],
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
      '|@gorhom/.*' +
      '|lucide-react-native' +
      ')/)',
  ],
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testMatch: ['**/__tests__/**/*.test.{ts,tsx}'],
  collectCoverageFrom: [
    'src/components/ui/**/*.{ts,tsx}',
    '!src/components/ui/index.ts',
  ],
};
