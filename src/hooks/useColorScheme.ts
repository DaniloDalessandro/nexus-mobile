import { useColorScheme as useRNColorScheme } from 'react-native';
import { useThemeStore } from '@/store/themeStore';
import { Colors } from '@/constants/colors';

export function useColorScheme() {
  const systemScheme = useRNColorScheme() ?? 'light';
  const { mode } = useThemeStore();
  const scheme = mode === 'system' ? systemScheme : mode;
  return {
    scheme,
    colors: Colors[scheme],
    isDark: scheme === 'dark',
  };
}
