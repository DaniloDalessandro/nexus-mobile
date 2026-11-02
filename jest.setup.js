// ─── Mocks de módulos nativos e externos ─────────────────────────────────────

jest.mock('react-native-reanimated', () => require('react-native-reanimated/mock'));

// RevenueCat (módulo nativo): mock com métodos espiáveis por teste
jest.mock('react-native-purchases', () => {
  const Purchases = {
    configure: jest.fn(async () => {}),
    setLogLevel: jest.fn(),
    logIn: jest.fn(async () => ({ customerInfo: {}, created: false })),
    logOut: jest.fn(async () => ({})),
    getOfferings: jest.fn(async () => ({ current: null })),
    purchasePackage: jest.fn(async () => ({ customerInfo: {} })),
    restorePurchases: jest.fn(async () => ({})),
    getCustomerInfo: jest.fn(async () => ({ entitlements: { active: {} } })),
  };
  return { __esModule: true, default: Purchases, LOG_LEVEL: { DEBUG: 'DEBUG' } };
});

// SecureStore em memória (usado pelo aviso do plano gratuito via authStore)
jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    getItemAsync: jest.fn(async (k) => (store.has(k) ? store.get(k) : null)),
    setItemAsync: jest.fn(async (k, v) => {
      store.set(k, v);
    }),
    deleteItemAsync: jest.fn(async (k) => {
      store.delete(k);
    }),
  };
});

jest.mock('expo-linear-gradient', () => ({
  LinearGradient: 'LinearGradient',
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn() },
  Link: 'Link',
  useLocalSearchParams: jest.fn(() => ({})),
}));

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: jest.fn(() => ({ top: 0, bottom: 0, left: 0, right: 0 })),
  SafeAreaProvider: ({ children }) => children,
}));

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn(),
  set: jest.fn(),
  clearAll: jest.fn(),
}));

// Mock useColorScheme
jest.mock('@/hooks/useColorScheme', () => ({
  useColorScheme: jest.fn(() => ({
    colors: {
      primary: '#4338ca',
      primaryForeground: '#ffffff',
      background: '#ffffff',
      foreground: '#0f172a',
      card: '#ffffff',
      border: '#e2e8f0',
      muted: '#f1f5f9',
      mutedForeground: '#64748b',
      destructive: '#ef4444',
      success: '#22c55e',
    },
    isDark: false,
    scheme: 'light',
  })),
}));

// Mock react-native-paper com implementações simples
jest.mock('react-native-paper', () => {
  const React = require('react');
  const {
    View,
    TextInput: RNTextInput,
    Text,
    TouchableOpacity,
    ActivityIndicator: RNActivity,
  } = require('react-native');

  const MockTextInput = (props) => {
    const {
      value,
      onChangeText,
      right,
      secureTextEntry,
      placeholder,
      keyboardType,
      autoCapitalize,
      returnKeyType,
      editable,
      maxLength,
      multiline,
      numberOfLines,
    } = props;
    return React.createElement(
      View,
      { testID: 'paper-text-input' },
      React.createElement(RNTextInput, {
        value,
        onChangeText,
        secureTextEntry,
        placeholder,
        keyboardType,
        autoCapitalize,
        returnKeyType,
        editable,
        maxLength,
        multiline,
        numberOfLines,
      }),
      right || null,
    );
  };

  MockTextInput.Icon = function MockTextInputIcon(props) {
    const { icon, onPress } = props;
    return React.createElement(
      TouchableOpacity,
      { onPress, testID: 'icon-' + icon },
      React.createElement(Text, null, icon),
    );
  };

  const MockButton = (props) => {
    const { children, onPress, disabled, accessibilityLabel } = props;
    return React.createElement(
      TouchableOpacity,
      {
        onPress: disabled ? undefined : onPress,
        disabled,
        testID: 'paper-button',
        accessibilityLabel,
      },
      React.createElement(Text, null, typeof children === 'string' ? children : null),
    );
  };

  const MockHelperText = (props) => {
    const { children, type } = props;
    return React.createElement(Text, { testID: 'helper-' + type }, children);
  };

  const MockText = (props) => React.createElement(Text, props, props.children);

  return {
    TextInput: MockTextInput,
    HelperText: MockHelperText,
    Button: MockButton,
    Text: MockText,
    ActivityIndicator: (props) => React.createElement(RNActivity, props),
    PaperProvider: ({ children }) => children,
    Portal: {
      Host: ({ children }) => children,
    },
  };
});

// Mock react-native-element-dropdown
jest.mock('react-native-element-dropdown', () => {
  const React = require('react');
  const { TouchableOpacity, Text } = require('react-native');

  const MockDropdown = (props) => {
    const { value, onChange, data, placeholder } = props;
    return React.createElement(
      TouchableOpacity,
      { testID: 'dropdown', onPress: () => onChange && onChange(data?.[0] ?? {}) },
      React.createElement(Text, null, value || placeholder),
    );
  };

  return { Dropdown: MockDropdown };
});
