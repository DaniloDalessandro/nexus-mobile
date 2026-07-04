const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /node_modules\/.*\/\.cxx\/.*/,
  /node_modules\/.*\/\.gradle\/.*/,
];

// @tanstack/query-core ships "modern" builds with private class fields (#field)
// that Hermes doesn't support. Force Babel to transpile them.
config.transformer.transformIgnorePatterns = [
  'node_modules/(?!(react-native|@react-native|expo|@expo|nativewind|react-native-reanimated|react-native-worklets|react-native-screens|react-native-safe-area-context|react-native-gesture-handler|react-native-svg|react-native-mmkv|react-native-flash-message|@shopify|@gorhom|@tanstack|lucide-react-native)/)',
];

module.exports = withNativeWind(config, { input: './global.css' });
