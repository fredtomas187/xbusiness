import { supabase } from './supabase';
import { Venda, Produto, Cliente } from '@/types';

export const vendasService = {
  async listarVendas(empresa_id: string, filtros?: { estado?: string; data_inicio?: string; data_fim?: string }) {
    let query = supabase
      .from('vendas')
      .select(`*, cliente:clientes(*), itens:itens_venda(*, produto:produtos(*))`)
      .eq('empresa_id', empresa_id)
      .order('criado_em', { ascending: false });

    if (filtros?.estado) query = query.eq('estado', filtros.estado);
    if (filtros?.data_inicio) query = query.gte('criado_em', filtros.data_inicio);
    if (filtros?.data_fim) query = query.lte('criado_em', filtros.data_fim);

    const { data, error } = await query;
    if (error) throw error;
    return data as Venda[];
  },

  async criarVenda(venda: Omit<Venda, 'id' | 'criado_em'>) {
    const { data, error } = await supabase
      .from('vendas')
      .insert(venda)
      .select()
      .single();
    if (error) throw error;

    // Update stock
    for (const item of venda.itens) {
      await supabase.rpc('decrementar_stock', {
        p_produto_id: item.produto_id,
        p_quantidade: item.quantidade,
      });
    }
    return data as Venda;
  },

  async resumoVendas(empresa_id: string) {
    const { data, error } = await supabase.rpc('resumo_vendas', { p_empresa_id: empresa_id });
    if (error) throw error;
    return data;
  },

  // Produtos
  async listarProdutos(empresa_id: string) {
    const { data, error } = await supabase
      .from('produtos')
      .select('*')
      .eq('empresa_id', empresa_id)
      .eq('ativo', true)
      .order('nome');
    if (error) throw error;
    return data as Produto[];
  },

  async criarProduto(produto: Omit<Produto, 'id'>) {
    const { data, error } = await supabase.from('produtos').insert(produto).select().single();
    if (error) throw error;
    return data as Produto;
  },

  // Clientes
  async listarClientes(empresa_id: string) {
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('empresa_id', empresa_id)
      .order('nome');
    if (error) throw error;
    return data as Cliente[];
  },

  async criarCliente(cliente: Omit<Cliente, 'id' | 'criado_em'>) {
    const { data, error } = await supabase.from('clientes').insert(cliente).select().single();
    if (error) throw error;
    return data as Cliente;
  },
};
