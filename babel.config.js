module.exports = function (api) {
  const isTest = process.env.NODE_ENV === 'test';
  api.cache.using(() => isTest);
  return {
    presets: [
      // Force hermes-v0 profile so that @babel/plugin-transform-class-properties
      // and @babel/plugin-transform-private-methods are included. The hermes-v1
      // profile (default for SDK 54+) skips those transforms assuming native Hermes
      // support, but the bundled Hermes version doesn't support #field syntax.
      ['babel-preset-expo', {
        jsxImportSource: isTest ? undefined : 'nativewind',
        unstable_transformProfile: 'hermes-v0',
      }],
      ...(isTest ? [] : ['nativewind/babel']),
    ],
    plugins: isTest ? [] : ['react-native-worklets/plugin'],
    assumptions: {
      privateFieldsAsProperties: true,
      setPublicClassFields: true,
    },
  };
};
