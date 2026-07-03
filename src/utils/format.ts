import { MOEDA_SIMBOLO } from '@/constants';

type Moeda = 'AOA' | 'USD';

export function formatMoeda(value: number, moeda: Moeda = 'AOA'): string {
  const simbolo = MOEDA_SIMBOLO[moeda];
  return `${simbolo} ${value.toLocaleString('pt-AO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function formatData(dateStr: string, opts?: Intl.DateTimeFormatOptions): string {
  return new Date(dateStr).toLocaleDateString('pt-AO', opts ?? { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export function formatDataHora(dateStr: string): string {
  return new Date(dateStr).toLocaleString('pt-AO', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max) + '…' : str;
}

export function initiais(nome: string): string {
  return nome.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();
}

export function percentChange(antigo: number, novo: number): number {
  if (antigo === 0) return 0;
  return ((novo - antigo) / antigo) * 100;
}
