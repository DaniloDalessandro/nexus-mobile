import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';

function toDate(value: string | Date): Date {
  return typeof value === 'string' ? parseISO(value) : value;
}

export function formatDate(value: string | Date, pattern = 'dd/MM/yyyy'): string {
  try {
    return format(toDate(value), pattern, { locale: ptBR });
  } catch {
    return '';
  }
}

export function formatDateTime(value: string | Date): string {
  return formatDate(value, "dd/MM/yyyy 'às' HH:mm");
}

export function formatRelative(value: string | Date): string {
  try {
    return formatDistanceToNow(toDate(value), { locale: ptBR, addSuffix: true });
  } catch {
    return '';
  }
}

export function secondsToTimer(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
