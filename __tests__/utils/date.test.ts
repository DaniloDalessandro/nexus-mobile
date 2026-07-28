import { formatDate, formatDateTime, secondsToTimer } from '@/utils/date';

describe('formatDate', () => {
  it('formata data ISO string', () => {
    expect(formatDate('2025-07-15')).toBe('15/07/2025');
  });

  it('formata objeto Date', () => {
    expect(formatDate(new Date(2025, 0, 5))).toBe('05/01/2025');
  });

  it('usa padrão dd/MM/yyyy por padrão', () => {
    expect(formatDate('2025-12-31')).toBe('31/12/2025');
  });

  it('aceita padrão customizado', () => {
    expect(formatDate('2025-07-15', 'MM/yyyy')).toBe('07/2025');
  });

  it('retorna string vazia para data inválida', () => {
    expect(formatDate('nao-e-data')).toBe('');
  });
});

describe('formatDateTime', () => {
  it('formata data e hora com "às"', () => {
    const result = formatDateTime('2025-07-15T14:30:00');
    expect(result).toContain('15/07/2025');
    expect(result).toContain('às');
    expect(result).toContain('14:30');
  });
});

describe('secondsToTimer', () => {
  it('converte 0 segundos', () => {
    expect(secondsToTimer(0)).toBe('00:00');
  });

  it('converte 59 segundos', () => {
    expect(secondsToTimer(59)).toBe('00:59');
  });

  it('converte 60 segundos', () => {
    expect(secondsToTimer(60)).toBe('01:00');
  });

  it('converte 3600 segundos (1 hora)', () => {
    expect(secondsToTimer(3600)).toBe('60:00');
  });

  it('converte 7200 segundos (2 horas)', () => {
    expect(secondsToTimer(7200)).toBe('120:00');
  });

  it('converte 90 segundos', () => {
    expect(secondsToTimer(90)).toBe('01:30');
  });

  it('zero-padding nos segundos', () => {
    expect(secondsToTimer(65)).toBe('01:05');
  });
});
