// ─── Re-exporta tudo de auth (inclui User, Empresa, Role, etc.) ─────────────
export type {
  Role,
  EstadoConta,
  Modulo,
  Acao,
  PermissaoOverride,
  User,
  Empresa,
  Convite,
  SessaoLogin,
} from './auth';

export { ROLE_LABELS, ROLE_CORES, ROLE_EMOJIS, ROLE_DESCRICOES } from './auth';

// ─── Vendas ──────────────────────────────────────────────────────────────────
export interface Produto {
  id: string;
  nome: string;
  descricao?: string;
  preco: number;
  custo: number;
  stock: number;
  stock_minimo: number;
  categoria?: string;
  codigo_barras?: string;
  imagem_url?: string;
  empresa_id: string;
  ativo: boolean;
}

export interface Cliente {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  nif?: string;
  endereco?: string;
  empresa_id: string;
  saldo_devedor: number;
  nivel_fidelidade?: 'bronze' | 'prata' | 'ouro' | 'platina';
  criado_em: string;
}

export interface ItemVenda {
  produto_id: string;
  produto?: Produto;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
}

export interface Venda {
  id: string;
  cliente_id?: string;
  cliente?: Cliente;
  itens: ItemVenda[];
  subtotal: number;
  desconto: number;
  total: number;
  metodo_pagamento: 'dinheiro' | 'transferencia' | 'multicaixa' | 'credito';
  estado: 'pendente' | 'pago' | 'cancelado';
  notas?: string;
  empresa_id: string;
  vendedor_id: string;
  criado_em: string;
}

// ─── Compras ─────────────────────────────────────────────────────────────────
export interface Fornecedor {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  nif?: string;
  endereco?: string;
  empresa_id: string;
}

export interface ItemCompra {
  produto_id: string;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
}

export interface Compra {
  id: string;
  fornecedor_id: string;
  fornecedor?: Fornecedor;
  itens: ItemCompra[];
  total: number;
  estado: 'pendente' | 'recebido' | 'cancelado';
  data_entrega?: string;
  empresa_id: string;
  criado_em: string;
}

// ─── RH ──────────────────────────────────────────────────────────────────────
export interface Funcionario {
  id: string;
  nome: string;
  email?: string;
  telefone?: string;
  cargo: string;
  departamento: string;
  salario_base: number;
  data_contratacao: string;
  estado: 'ativo' | 'inativo' | 'ferias';
  empresa_id: string;
}

export interface Salario {
  id: string;
  funcionario_id: string;
  mes: number;
  ano: number;
  salario_base: number;
  bonus: number;
  deducoes: number;
  liquido: number;
  estado: 'pendente' | 'pago';
  empresa_id: string;
}

// ─── Financeiro ──────────────────────────────────────────────────────────────
export interface Transacao {
  id: string;
  tipo: 'receita' | 'despesa';
  categoria: string;
  descricao: string;
  valor: number;
  data: string;
  conta_id: string;
  empresa_id: string;
  criado_em: string;
}

export interface Conta {
  id: string;
  nome: string;
  tipo: 'corrente' | 'poupanca' | 'caixa';
  saldo: number;
  moeda: 'AOA' | 'USD';
  empresa_id: string;
}

// ─── Wallet ──────────────────────────────────────────────────────────────────
export interface Wallet {
  id: string;
  user_id: string;
  saldo: number;
  moeda: 'AOA' | 'USD';
}

export interface TransacaoWallet {
  id: string;
  wallet_id: string;
  tipo: 'deposito' | 'saque' | 'transferencia' | 'pagamento';
  valor: number;
  descricao?: string;
  destinatario_id?: string;
  estado: 'pendente' | 'concluido' | 'falhou';
  criado_em: string;
}

// ─── IA ──────────────────────────────────────────────────────────────────────
export interface InsightIA {
  id: string;
  tipo: 'alerta' | 'sugestao' | 'previsao';
  titulo: string;
  descricao: string;
  modulo: string;
  prioridade: 'alta' | 'media' | 'baixa';
  lido: boolean;
  empresa_id: string;
  criado_em: string;
}

// ─── Contabilidade ───────────────────────────────────────────────────────────
export interface LancamentoContabil {
  id: string;
  data: string;
  descricao: string;
  debito: string;
  credito: string;
  valor: number;
  referencia?: string;
  empresa_id: string;
}
