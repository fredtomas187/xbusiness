/**
 * dashboard.service.ts
 * Busca todos os dados do Dashboard directamente no Supabase.
 * Sem backend, sem Axios.
 */
import { supabase } from './supabase';

export interface ResumoDashboard {
  vendas_hoje:          number;
  vendas_mes:           number;
  total_clientes:       number;
  produtos_stock_baixo: number;
  total_produtos:       number;
  receita_semana:       number;
}

export interface PontoGrafico {
  label: string;
  value: number;
}

// ─── Resumo geral ─────────────────────────────────────────────────────────────
export async function obterResumoDashboard(empresa_id: string): Promise<ResumoDashboard> {
  const hoje = new Date();
  const inicioHoje = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()).toISOString();
  const inicioMes  = new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString();

  const queries = await Promise.all([
    // Vendas de hoje
    supabase
      .from('vendas')
      .select('total')
      .eq('empresa_id', empresa_id)
      .eq('estado', 'pago')
      .gte('criado_em', inicioHoje),

    // Vendas do mês
    supabase
      .from('vendas')
      .select('total')
      .eq('empresa_id', empresa_id)
      .eq('estado', 'pago')
      .gte('criado_em', inicioMes),

    // Total de clientes
    supabase
      .from('clientes')
      .select('id', { count: 'exact', head: true })
      .eq('empresa_id', empresa_id),

    // Produtos com stock baixo (evitar comparação campo-vs-campo no endpoint)
    supabase
      .from('produtos')
      .select('id', { count: 'exact', head: true })
      .eq('empresa_id', empresa_id)
      .eq('ativo', true),

    // Total de produtos activos
    supabase
      .from('produtos')
      .select('id', { count: 'exact', head: true })
      .eq('empresa_id', empresa_id)
      .eq('ativo', true),
  ]);


  const [vendasHojeRes, vendasMesRes, clientesRes, stockRes, produtosRes] = queries;

  // Validar erros explicitamente (loga cada erro com contexto da query)
  const erroVendasHoje   = (vendasHojeRes as any).error;
  const erroVendasMes    = (vendasMesRes as any).error;
  const erroClientes     = (clientesRes as any).error;
  const erroStock        = (stockRes as any).error;
  const erroProdutos     = (produtosRes as any).error;

  const normalizar = (err: any) => {
    try {
      return JSON.stringify(err);
    } catch {
      return String(err);
    }
  };

  if (erroVendasHoje || erroVendasMes || erroClientes || erroStock || erroProdutos) {
    console.log('[Dashboard] empresa_id:', empresa_id);
    if (erroVendasHoje) console.log('[Dashboard] erro vendasHoje:', normalizar(erroVendasHoje));
    if (erroVendasMes)  console.log('[Dashboard] erro vendasMes:', normalizar(erroVendasMes));
    if (erroClientes)   console.log('[Dashboard] erro clientes:', normalizar(erroClientes));
    if (erroStock)      console.log('[Dashboard] erro stock baixo:', normalizar(erroStock));
    if (erroProdutos)   console.log('[Dashboard] erro total produtos:', normalizar(erroProdutos));

    throw new Error('Falha ao carregar o resumo do dashboard. Tenta novamente.');
  }



  const vendas_hoje = (vendasHojeRes.data ?? []).reduce((s, v) => s + Number((v as any).total), 0);
  const vendas_mes  = (vendasMesRes.data  ?? []).reduce((s, v) => s + Number((v as any).total), 0);

  return {
    vendas_hoje,
    vendas_mes,
    total_clientes:       clientesRes.count  ?? 0,
    produtos_stock_baixo: stockRes.count     ?? 0,
    total_produtos:       produtosRes.count  ?? 0,
    receita_semana:       vendas_mes,
  };
}

// ─── Dados para o gráfico de barras (últimos 7 dias) ─────────────────────────
export async function obterVendasSemana(empresa_id: string): Promise<PontoGrafico[]> {
  const dias: PontoGrafico[] = [];
  const hoje = new Date();

  // Construir array dos últimos 7 dias
  for (let i = 6; i >= 0; i--) {
    const d = new Date(hoje);
    d.setDate(d.getDate() - i);
    const inicio = new Date(d.getFullYear(), d.getMonth(), d.getDate()).toISOString();
    const fim    = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).toISOString();

    const { data } = await supabase
      .from('vendas')
      .select('total')
      .eq('empresa_id', empresa_id)
      .eq('estado', 'pago')
      .gte('criado_em', inicio)
      .lt('criado_em', fim);

    const total = (data ?? []).reduce((s, v) => s + Number(v.total), 0);
    const labels = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

    dias.push({ label: labels[d.getDay()], value: total });
  }

  return dias;
}

// ─── Produtos com stock crítico ───────────────────────────────────────────────
export interface ProdutoStockBaixo {
  id:           string;
  nome:         string;
  stock:        number;
  stock_minimo: number;
}

export async function obterProdutosStockBaixo(empresa_id: string): Promise<ProdutoStockBaixo[]> {
  const { data, error } = await supabase
    .from('produtos')
    .select('id, nome, stock, stock_minimo')
    .eq('empresa_id', empresa_id)
    .eq('ativo', true)
    .order('stock', { ascending: true })
    .limit(5);

  if (error) {
    console.log('[Dashboard] Erro stock baixo:', error.message);
    return [];
  }

  // Filtrar apenas os que estão abaixo do mínimo
  return (data ?? []).filter((p) => p.stock <= p.stock_minimo);
}

// ─── Últimas vendas ───────────────────────────────────────────────────────────
export interface UltimaVenda {
  id:         string;
  total:      number;
  estado:     string;
  criado_em:  string;
  cliente:    { nome: string } | null;
}

export async function obterUltimasVendas(empresa_id: string): Promise<UltimaVenda[]> {
  const { data, error } = await supabase
    .from('vendas')
    .select('id, total, estado, criado_em, cliente:clientes(nome)')
    .eq('empresa_id', empresa_id)
    .order('criado_em', { ascending: false })
    .limit(5);

  if (error) {
    console.log('[Dashboard] Erro últimas vendas:', error.message);
    return [];
  }

  return data as unknown as UltimaVenda[];

}
