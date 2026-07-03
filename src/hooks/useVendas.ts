import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/store/auth.store';
import { useAppStore } from '@/store/app.store';
import { enqueueVenda } from '@/services/db.local';
import { Venda, Produto, Cliente } from '@/types';

function gerarId(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function useEmpresaId() {
  return useAuthStore((s) => s.user?.empresa_id ?? '');
}

export function useVendas() {
  const empresa_id = useEmpresaId();
  return useQuery({
    queryKey: ['vendas', empresa_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('vendas')
        .select('*, cliente:clientes(id,nome)')
        .eq('empresa_id', empresa_id)
        .order('criado_em', { ascending: false });
      if (error) throw error;
      return (data ?? []) as Venda[];
    },
    enabled: !!empresa_id,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}

export function useProdutos() {
  const empresa_id = useEmpresaId();
  return useQuery({
    queryKey: ['produtos', empresa_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('produtos')
        .select('*')
        .eq('empresa_id', empresa_id)
        .eq('ativo', true)
        .order('nome');
      if (error) throw error;
      return (data ?? []) as Produto[];
    },
    enabled: !!empresa_id,
    retry: 1,
  });
}

export function useClientes() {
  const empresa_id = useEmpresaId();
  return useQuery({
    queryKey: ['clientes', empresa_id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('clientes')
        .select('*')
        .eq('empresa_id', empresa_id)
        .order('nome');
      if (error) throw error;
      return (data ?? []) as Cliente[];
    },
    enabled: !!empresa_id,
    retry: 1,
  });
}

export function useCriarVenda() {
  const qc = useQueryClient();
  const empresa_id = useEmpresaId();
  const user = useAuthStore((s) => s.user);
  const { isOffline, incrementPending } = useAppStore();

  return useMutation({
    mutationFn: async (venda: Omit<Venda, 'id' | 'criado_em'>) => {
      if (isOffline) {
        const id = gerarId();
        await enqueueVenda(id, { ...venda, id });
        incrementPending();
        return { ...venda, id, criado_em: new Date().toISOString() } as Venda;
      }

      const { data, error } = await supabase
        .from('vendas')
        .insert({ ...venda, empresa_id, vendedor_id: user!.id })
        .select()
        .single();
      if (error) throw error;
      return data as Venda;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['vendas'] });
      qc.invalidateQueries({ queryKey: ['dashboard-resumo'] });
      qc.invalidateQueries({ queryKey: ['dashboard-semana'] });
      qc.invalidateQueries({ queryKey: ['dashboard-ultimas-vendas'] });
    },
  });
}

// Mantido por compatibilidade com código antigo — usa o hook do dashboard
export function useResumoVendas() {
  const empresa_id = useEmpresaId();
  return useQuery({
    queryKey: ['resumo-vendas', empresa_id],
    queryFn: async () => ({ vendas_hoje: 0, vendas_mes: 0, total_clientes: 0, produtos_stock_baixo: 0 }),
    enabled: false,
  });
}
