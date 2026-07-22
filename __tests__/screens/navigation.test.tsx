import { router } from 'expo-router';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('Navegação — router mock', () => {
  it('router.push é uma função mockada', () => {
    expect(typeof router.push).toBe('function');
  });

  it('router.replace é uma função mockada', () => {
    expect(typeof router.replace).toBe('function');
  });

  it('router.back é uma função mockada', () => {
    expect(typeof router.back).toBe('function');
  });

  it('router.push pode ser chamado com rota de tab', () => {
    router.push('/(tabs)/planos' as any);
    expect(router.push).toHaveBeenCalledWith('/(tabs)/planos');
  });

  it('router.push pode ser chamado com rota de detalhe', () => {
    router.push('/simulados/quiz-001/informacoes' as any);
    expect(router.push).toHaveBeenCalledWith('/simulados/quiz-001/informacoes');
  });

  it('router.replace pode ser chamado', () => {
    router.replace('/(tabs)' as any);
    expect(router.replace).toHaveBeenCalledTimes(1);
  });

  it('router.back pode ser chamado', () => {
    router.back();
    expect(router.back).toHaveBeenCalledTimes(1);
  });

  it('não confunde push e replace', () => {
    router.push('/a' as any);
    router.replace('/b' as any);
    expect(router.push).toHaveBeenCalledWith('/a');
    expect(router.replace).toHaveBeenCalledWith('/b');
    expect(router.push).not.toHaveBeenCalledWith('/b');
  });
});

describe('Navegação — validação de deep link', () => {
  it('link interno válido começa com /', () => {
    expect('/simulados/quiz-001'.startsWith('/')).toBe(true);
  });

  it('link externo não começa com /', () => {
    expect('https://exemplo.com'.startsWith('/')).toBe(false);
  });

  it('link nulo não deve navegar', () => {
    const link = null as string | null;
    expect(link !== null && link.startsWith('/')).toBe(false);
  });

  it('link vazio não deve navegar', () => {
    expect(''.startsWith('/')).toBe(false);
  });

  it('rota de planos é interna', () => {
    expect('/(tabs)/planos'.startsWith('/')).toBe(true);
  });
});
