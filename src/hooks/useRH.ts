import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/services/api';
import { Funcionario, Salario } from '@/types';

export function useFuncionarios() {
  return useQuery<Funcionario[]>({
    queryKey: ['funcionarios'],
    queryFn: () => api.get('/rh/funcionarios').then((r) => r.data),
  });
}

export function useSalarios(mes?: number, ano?: number) {
  return useQuery<Salario[]>({
    queryKey: ['salarios', mes, ano],
    queryFn: () => api.get('/rh/salarios', { params: { mes, ano } }).then((r) => r.data),
  });
}

export function useCriarFuncionario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (f: Omit<Funcionario, 'id' | 'empresa_id'>) =>
      api.post('/rh/funcionarios', f).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['funcionarios'] }),
  });
}

export function useProcessarSalarios() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: { mes: number; ano: number }) =>
      api.post('/rh/salarios/processar', payload).then((r) => r.data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['salarios'] }),
  });
}
