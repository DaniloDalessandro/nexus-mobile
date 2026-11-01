/**
 * themeStore: modo de tema persistido no MMKV.
 */
import { useThemeStore } from '@/store/themeStore';

// jest.mock é içado para antes dos imports; o Map só é usado depois, quando o store lê/grava.
const mockStorage = new Map<string, string>();

jest.mock('react-native-mmkv', () => ({
  MMKV: jest.fn().mockImplementation(() => ({
    getString: (key: string) => mockStorage.get(key),
    set: (key: string, value: string) => mockStorage.set(key, value),
    delete: (key: string) => mockStorage.delete(key),
  })),
}));

beforeEach(() => {
  useThemeStore.setState({ mode: 'system' });
});

describe('themeStore', () => {
  it('começa seguindo o sistema', () => {
    expect(useThemeStore.getState().mode).toBe('system');
  });

  it.each(['light', 'dark', 'system'] as const)('setMode(%s) troca o modo', (mode) => {
    useThemeStore.getState().setMode(mode);
    expect(useThemeStore.getState().mode).toBe(mode);
  });

  it('persiste o modo escolhido no armazenamento', () => {
    useThemeStore.getState().setMode('dark');
    const saved = JSON.parse(mockStorage.get('theme') ?? '{}');
    expect(saved.state.mode).toBe('dark');
  });

  it('limpar a persistência remove a chave do armazenamento', async () => {
    useThemeStore.getState().setMode('light');
    expect(mockStorage.has('theme')).toBe(true);
    await useThemeStore.persist.clearStorage();
    expect(mockStorage.has('theme')).toBe(false);
  });

  it('reidrata o modo salvo', async () => {
    mockStorage.set('theme', JSON.stringify({ state: { mode: 'light' }, version: 0 }));
    await useThemeStore.persist.rehydrate();
    expect(useThemeStore.getState().mode).toBe('light');
  });
});
