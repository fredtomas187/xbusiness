export type Role = 'dono' | 'gerente' | 'funcionario' | 'cliente';
export type EstadoConta = 'ativo' | 'inativo' | 'suspenso' | 'pendente';
export type Modulo =
  | 'vendas' | 'compras' | 'rh' | 'financeiro' | 'contabilidade'
  | 'wallet' | 'marketplace' | 'ia' | 'relatorios' | 'configuracoes'
  | 'utilizadores' | 'produtos' | 'clientes';
export type Acao = 'ler' | 'criar' | 'editar' | 'eliminar' | 'exportar';

export interface PermissaoOverride {
  modulo:   Modulo;
  acao:     Acao;
  permitido: boolean;
}

export interface User {
  id:          string;
  nome:        string;
  email:       string;
  telefone?:   string;
  role:        Role;
  estado:      EstadoConta;
  avatar_url?: string;
  empresa_id:  string;
  empresa?:    Empresa;
  departamento?: string;
  ultimo_login?: string;
  criado_em:   string;
}

export interface Empresa {
  id:       string;
  nome:     string;
  nif?:     string;
  setor:    string;
  logo_url?: string;
  moeda:    'AOA' | 'USD';
  criado_em: string;
}

export interface Convite {
  id:          string;
  email:       string;
  role:        Role;
  token:       string;
  expira_em:   string;
  usado:       boolean;
  criado_por:  string;
  criado_em:   string;
  criador?:    { nome: string; email: string };
}

export interface SessaoLogin {
  access_token:  string;
  refresh_token: string;
  sessao_id:     string;
  user:          User;
  permissoes:    PermissaoOverride[];
}

export const ROLE_LABELS: Record<Role, string> = {
  dono:        'Dono',
  gerente:     'Gerente',
  funcionario: 'Funcionário',
  cliente:     'Cliente',
};

export const ROLE_CORES: Record<Role, string> = {
  dono:        '#A855F7',
  gerente:     '#2D7BFF',
  funcionario: '#00D4AA',
  cliente:     '#F59E0B',
};

export const ROLE_EMOJIS: Record<Role, string> = {
  dono:        '👑',
  gerente:     '🏢',
  funcionario: '👤',
  cliente:     '🛍️',
};

export const ROLE_DESCRICOES: Record<Role, string> = {
  dono:        'Acesso total. Gere utilizadores, permissões e configurações.',
  gerente:     'Gere operações e equipa. Sem acesso a configurações críticas.',
  funcionario: 'Regista vendas e consulta stocks.',
  cliente:     'Portal de cliente: faturas, wallet e marketplace.',
};
