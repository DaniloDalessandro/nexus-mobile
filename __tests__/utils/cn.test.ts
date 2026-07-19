import { cn } from '@/utils/cn';

describe('cn', () => {
  it('retorna classe única', () => {
    expect(cn('foo')).toBe('foo');
  });

  it('concatena múltiplas classes', () => {
    expect(cn('foo', 'bar')).toBe('foo bar');
  });

  it('ignora valores falsy', () => {
    expect(cn('foo', undefined, null, false, 'bar')).toBe('foo bar');
  });

  it('aplica condicional com objeto', () => {
    expect(cn({ active: true, disabled: false })).toBe('active');
  });

  it('combina objeto e string', () => {
    expect(cn('base', { active: true })).toBe('base active');
  });

  it('resolve conflitos Tailwind (twMerge)', () => {
    // twMerge deve resolver conflito: p-2 sobrepõe p-4
    const result = cn('p-4', 'p-2');
    expect(result).toBe('p-2');
  });

  it('retorna string vazia quando sem argumentos', () => {
    expect(cn()).toBe('');
  });

  it('resolve conflito de cores de texto', () => {
    const result = cn('text-red-500', 'text-blue-500');
    expect(result).toBe('text-blue-500');
  });
});
