import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Transacao, Conta } from '@/types';

export function useContas() {
  return useQuery<Conta[]>({
    queryKey: ['contas'],
    queryFn: () => api.get('/financeiro/contas').then((r) => r.data),
  });
}

export function useTransacoes(tipo?: 'receita' | 'despesa') {
  return useQuery({
    queryKey: ['transacoes', tipo],
    queryFn: () => api.get('/financeiro/transacoes', { params: { tipo, limit: 30 } }).then((r) => r.data),
  });
}

export function useResumoFinanceiro() {
  return useQuery({
    queryKey: ['financeiro-resumo'],
    queryFn: () => api.get('/financeiro/resumo').then((r) => r.data),
    staleTime: 1000 * 60 * 2,
  });
}

export function useCriarTransacao() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (t: Omit<Transacao, 'id' | 'empresa_id' | 'criado_em'>) =>
      api.post('/financeiro/transacoes', t).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['transacoes'] });
      qc.invalidateQueries({ queryKey: ['financeiro-resumo'] });
    },
  });
}
