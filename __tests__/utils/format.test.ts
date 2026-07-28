import { formatNumber, formatPercent, maskCPF, maskPhone, initials } from '@/utils/format';

describe('formatNumber', () => {
  it('formata número inteiro', () => {
    expect(formatNumber(1000)).toBe('1.000');
  });

  it('formata zero', () => {
    expect(formatNumber(0)).toBe('0');
  });

  it('formata número grande', () => {
    expect(formatNumber(1234567)).toBe('1.234.567');
  });

  it('retorna — para null', () => {
    expect(formatNumber(null)).toBe('—');
  });

  it('retorna — para undefined', () => {
    expect(formatNumber(undefined)).toBe('—');
  });

  it('formata número negativo', () => {
    expect(formatNumber(-500)).toBe('-500');
  });
});

describe('formatPercent', () => {
  it('formata 0 dígitos decimais', () => {
    expect(formatPercent(75.6)).toBe('76%');
  });

  it('formata com 2 dígitos decimais', () => {
    expect(formatPercent(75.123, 2)).toBe('75.12%');
  });

  it('retorna — para null', () => {
    expect(formatPercent(null)).toBe('—');
  });

  it('retorna — para undefined', () => {
    expect(formatPercent(undefined)).toBe('—');
  });

  it('formata 100%', () => {
    expect(formatPercent(100)).toBe('100%');
  });

  it('formata 0%', () => {
    expect(formatPercent(0)).toBe('0%');
  });
});

describe('maskCPF', () => {
  it('formata CPF completo (11 dígitos)', () => {
    expect(maskCPF('12345678900')).toBe('123.456.789-00');
  });

  it('formata CPF com pontuação existente', () => {
    expect(maskCPF('123.456.789-00')).toBe('123.456.789-00');
  });

  it('formata digitação parcial (3 dígitos)', () => {
    expect(maskCPF('123')).toBe('123');
  });

  it('formata digitação parcial (6 dígitos)', () => {
    expect(maskCPF('123456')).toBe('123.456');
  });

  it('formata digitação parcial (9 dígitos)', () => {
    expect(maskCPF('123456789')).toBe('123.456.789');
  });

  it('trunca em 11 dígitos', () => {
    expect(maskCPF('123456789001')).toBe('123.456.789-00');
  });

  it('retorna vazio para string vazia', () => {
    expect(maskCPF('')).toBe('');
  });
});

describe('maskPhone', () => {
  it('formata celular com 11 dígitos (9 dígitos)', () => {
    expect(maskPhone('11987654321')).toBe('(11) 98765-4321');
  });

  it('formata telefone fixo com 10 dígitos', () => {
    expect(maskPhone('1133334444')).toBe('(11) 3333-4444');
  });

  it('formata digitação parcial (2 dígitos)', () => {
    // Com 2 dígitos o regex ainda não casa — retorna apenas os dígitos
    expect(maskPhone('11')).toBe('11');
  });

  it('trunca em 11 dígitos', () => {
    expect(maskPhone('119876543210')).toBe('(11) 98765-4321');
  });

  it('retorna vazio para string vazia', () => {
    expect(maskPhone('')).toBe('');
  });

  it('ignora caracteres não numéricos', () => {
    expect(maskPhone('(11) 98765-4321')).toBe('(11) 98765-4321');
  });
});

describe('initials', () => {
  it('retorna iniciais de nome e sobrenome', () => {
    expect(initials('João Silva')).toBe('JS');
  });

  it('retorna inicial única para nome simples', () => {
    expect(initials('João')).toBe('J');
  });

  it('retorna inicial do primeiro e último nome (nome composto)', () => {
    expect(initials('Maria da Silva Santos')).toBe('MS');
  });

  it('retorna ? para string vazia', () => {
    expect(initials('')).toBe('?');
  });

  it('retorna ? para null', () => {
    expect(initials(null)).toBe('?');
  });

  it('retorna ? para undefined', () => {
    expect(initials(undefined)).toBe('?');
  });

  it('retorna em maiúsculas', () => {
    expect(initials('ana beatriz')).toBe('AB');
  });

  it('ignora espaços extras', () => {
    expect(initials('  João  Silva  ')).toBe('JS');
  });
});
