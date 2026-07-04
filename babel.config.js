module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      // Force hermes-v0 profile so that @babel/plugin-transform-class-properties
      // and @babel/plugin-transform-private-methods are included. The hermes-v1
      // profile (default for SDK 54+) skips those transforms assuming native Hermes
      // support, but the bundled Hermes version doesn't support #field syntax.
      ['babel-preset-expo', { jsxImportSource: 'nativewind', unstable_transformProfile: 'hermes-v0' }],
      'nativewind/babel',
    ],
    plugins: ['react-native-worklets/plugin'],
    assumptions: {
      privateFieldsAsProperties: true,
      setPublicClassFields: true,
    },
  };
};
