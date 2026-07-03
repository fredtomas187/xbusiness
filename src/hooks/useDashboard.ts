/**
 * useDashboard.ts
 * Hooks React Query para o Dashboard.
 * Todos os dados vêm directamente do Supabase.
 */
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '@/store/auth.store';
import {
  obterResumoDashboard,
  obterVendasSemana,
  obterProdutosStockBaixo,
  obterUltimasVendas,
} from '@/services/dashboard.service';

function useEmpresaId() {
  return useAuthStore((s) => s.user?.empresa_id ?? '');
}

// ─── Resumo de KPIs ───────────────────────────────────────────────────────────
export function useResumoDashboard() {
  const empresa_id = useEmpresaId();

  return useQuery({
    queryKey: ['dashboard-resumo', empresa_id],
    queryFn:  () => obterResumoDashboard(empresa_id),
    enabled:  !!empresa_id,
    staleTime: 1000 * 60 * 2,   // 2 minutos
    retry: 1,
  });
}

// ─── Gráfico de barras (últimos 7 dias) ───────────────────────────────────────
export function useVendasSemana() {
  const empresa_id = useEmpresaId();

  return useQuery({
    queryKey: ['dashboard-semana', empresa_id],
    queryFn:  () => obterVendasSemana(empresa_id),
    enabled:  !!empresa_id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// ─── Produtos com stock baixo ─────────────────────────────────────────────────
export function useProdutosStockBaixo() {
  const empresa_id = useEmpresaId();

  return useQuery({
    queryKey: ['dashboard-stock-baixo', empresa_id],
    queryFn:  () => obterProdutosStockBaixo(empresa_id),
    enabled:  !!empresa_id,
    staleTime: 1000 * 60 * 5,
    retry: 1,
  });
}

// ─── Últimas vendas ───────────────────────────────────────────────────────────
export function useUltimasVendas() {
  const empresa_id = useEmpresaId();

  return useQuery({
    queryKey: ['dashboard-ultimas-vendas', empresa_id],
    queryFn:  () => obterUltimasVendas(empresa_id),
    enabled:  !!empresa_id,
    staleTime: 1000 * 60 * 2,
    retry: 1,
  });
}
