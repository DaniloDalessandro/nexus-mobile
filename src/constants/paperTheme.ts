import { MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import type { MD3Theme } from 'react-native-paper';
import { Colors } from './colors';

/**
 * Mapeia as cores do design system atual para o tema MD3 do React Native Paper.
 * NativeWind cuida do layout (flex, padding, margin).
 * Paper cuida dos componentes ricos (Button, TextInput, Dialog, Snackbar, etc.).
 */
function buildPaperTheme(mode: 'light' | 'dark'): MD3Theme {
  const c = Colors[mode];
  const base = mode === 'dark' ? MD3DarkTheme : MD3LightTheme;

  return {
    ...base,
    colors: {
      ...base.colors,
      // Primária
      primary: c.primary,
      onPrimary: c.primaryForeground,
      primaryContainer: mode === 'light' ? '#ede9fe' : '#3730a3',
      onPrimaryContainer: mode === 'light' ? '#1e1b4b' : '#e0e7ff',
      // Secundária
      secondary: c.accent,
      onSecondary: c.accentForeground,
      secondaryContainer: mode === 'light' ? '#f5f3ff' : '#2d1b69',
      onSecondaryContainer: mode === 'light' ? '#2d1b69' : '#e9d5ff',
      // Terciária
      tertiary: c.success,
      onTertiary: '#ffffff',
      tertiaryContainer: mode === 'light' ? '#dcfce7' : '#14532d',
      onTertiaryContainer: mode === 'light' ? '#14532d' : '#bbf7d0',
      // Erro
      error: c.destructive,
      onError: c.destructiveForeground,
      errorContainer: mode === 'light' ? '#fee2e2' : '#7f1d1d',
      onErrorContainer: mode === 'light' ? '#7f1d1d' : '#fecaca',
      // Superfícies
      background: c.background,
      onBackground: c.foreground,
      surface: c.card,
      onSurface: c.cardForeground,
      surfaceVariant: c.muted,
      onSurfaceVariant: c.mutedForeground,
      // Contorno
      outline: c.border,
      outlineVariant: c.input,
      // Outros
      shadow: '#000000',
      scrim: '#000000',
      inverseSurface: mode === 'light' ? '#1e293b' : '#f8fafc',
      inverseOnSurface: mode === 'light' ? '#f8fafc' : '#1e293b',
      inversePrimary: mode === 'light' ? '#a78bfa' : '#6b38f2',
      elevation: base.colors.elevation,
      surfaceDisabled: mode === 'light' ? 'rgba(15,23,42,0.12)' : 'rgba(248,250,252,0.12)',
      onSurfaceDisabled: mode === 'light' ? 'rgba(15,23,42,0.38)' : 'rgba(248,250,252,0.38)',
      backdrop: 'rgba(0,0,0,0.5)',
    },
  };
}

export const PaperLightTheme = buildPaperTheme('light');
export const PaperDarkTheme = buildPaperTheme('dark');
