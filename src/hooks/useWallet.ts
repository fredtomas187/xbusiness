import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Wallet, TransacaoWallet } from '@/types';

export function useWallet() {
  return useQuery<Wallet>({
    queryKey: ['wallet'],
    queryFn: () => api.get('/wallet').then((r) => r.data),
  });
}

export function useHistoricoWallet() {
  return useQuery<TransacaoWallet[]>({
    queryKey: ['wallet-historico'],
    queryFn: () => api.get('/wallet/historico').then((r) => r.data),
  });
}

export function useTransferirWallet() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (p: { destinatario_email: string; valor: number; descricao?: string }) =>
      api.post('/wallet/transferir', p).then((r) => r.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['wallet'] });
      qc.invalidateQueries({ queryKey: ['wallet-historico'] });
    },
  });
}
