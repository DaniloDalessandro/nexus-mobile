/**
 * Testes de tema (dark/light mode)
 * Verifica o mock de useColorScheme para light e dark mode.
 */
import { useColorScheme } from '@/hooks/useColorScheme';

// useColorScheme já está mockado no jest.setup.js

describe('useColorScheme — light mode (mock padrão)', () => {
  it('retorna isDark false', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.isDark).toBe(false);
  });

  it('retorna scheme "light"', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.scheme).toBe('light');
  });

  it('retorna cor primária indigo', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.primary).toBe('#4338ca');
  });

  it('retorna cor de fundo branca', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.background).toBe('#ffffff');
  });

  it('retorna cor de foreground escura', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.foreground).toBe('#0f172a');
  });

  it('retorna cor destructive vermelha', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.destructive).toBe('#ef4444');
  });

  it('retorna primaryForeground branco', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.primaryForeground).toBe('#ffffff');
  });
});

describe('useColorScheme — dark mode (mock override)', () => {
  const darkColors = {
    primary: '#818cf8',
    primaryForeground: '#ffffff',
    background: '#0f172a',
    foreground: '#f8fafc',
    card: '#1e293b',
    border: '#334155',
    muted: '#1e293b',
    mutedForeground: '#94a3b8',
    destructive: '#ef4444',
    success: '#22c55e',
  };

  beforeEach(() => {
    (useColorScheme as jest.Mock).mockReturnValue({
      colors: darkColors,
      isDark: true,
      scheme: 'dark',
    });
  });

  afterEach(() => {
    (useColorScheme as jest.Mock).mockReturnValue({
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
    });
  });

  it('retorna isDark true em dark mode', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.isDark).toBe(true);
  });

  it('retorna scheme "dark"', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.scheme).toBe('dark');
  });

  it('retorna cor primária mais clara em dark mode', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.primary).toBe('#818cf8');
  });

  it('retorna background escuro em dark mode', () => {
    const result = (useColorScheme as jest.Mock)();
    expect(result.colors.background).toBe('#0f172a');
  });
});
