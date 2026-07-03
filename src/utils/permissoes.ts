import { Role, Modulo, Acao, PermissaoOverride } from '@/types';

const PERMISSOES: Record<Role, Partial<Record<Modulo, Acao[]>>> = {
  dono: {
    vendas:        ['ler','criar','editar','eliminar','exportar'],
    compras:       ['ler','criar','editar','eliminar','exportar'],
    rh:            ['ler','criar','editar','eliminar','exportar'],
    financeiro:    ['ler','criar','editar','eliminar','exportar'],
    contabilidade: ['ler','criar','editar','eliminar','exportar'],
    wallet:        ['ler','criar','editar','eliminar','exportar'],
    marketplace:   ['ler','criar','editar','eliminar','exportar'],
    ia:            ['ler','criar','editar','eliminar','exportar'],
    relatorios:    ['ler','criar','editar','eliminar','exportar'],
    configuracoes: ['ler','criar','editar','eliminar','exportar'],
    utilizadores:  ['ler','criar','editar','eliminar','exportar'],
    produtos:      ['ler','criar','editar','eliminar','exportar'],
    clientes:      ['ler','criar','editar','eliminar','exportar'],
  },
  gerente: {
    vendas:        ['ler','criar','editar','exportar'],
    compras:       ['ler','criar','editar','exportar'],
    rh:            ['ler','criar','editar'],
    financeiro:    ['ler','criar','editar','exportar'],
    contabilidade: ['ler','criar','exportar'],
    wallet:        ['ler'],
    marketplace:   ['ler','criar','editar'],
    ia:            ['ler'],
    relatorios:    ['ler','exportar'],
    configuracoes: [],
    utilizadores:  ['ler','criar'],
    produtos:      ['ler','criar','editar'],
    clientes:      ['ler','criar','editar','exportar'],
  },
  funcionario: {
    vendas:        ['ler','criar'],
    compras:       ['ler'],
    rh:            [],
    financeiro:    [],
    contabilidade: [],
    wallet:        ['ler'],
    marketplace:   ['ler'],
    ia:            [],
    relatorios:    [],
    configuracoes: [],
    utilizadores:  [],
    produtos:      ['ler'],
    clientes:      ['ler','criar'],
  },
  cliente: {
    vendas:        ['ler'],
    compras:       [],
    rh:            [],
    financeiro:    [],
    contabilidade: [],
    wallet:        ['ler','criar'],
    marketplace:   ['ler','criar'],
    ia:            [],
    relatorios:    [],
    configuracoes: [],
    utilizadores:  [],
    produtos:      ['ler'],
    clientes:      [],
  },
};

export function temPermissaoLocal(
  role: Role,
  modulo: Modulo,
  acao: Acao,
  overrides: PermissaoOverride[] = []
): boolean {
  if (role === 'dono') return true;

  const ov = overrides.find((o) => o.modulo === modulo && o.acao === acao);
  if (ov !== undefined) return ov.permitido;

  return (PERMISSOES[role]?.[modulo] ?? []).includes(acao);
}

export function modulosVisiveis(role: Role, overrides: PermissaoOverride[] = []): Modulo[] {
  const todos = Object.keys(PERMISSOES.dono) as Modulo[];
  return todos.filter((m) => temPermissaoLocal(role, m, 'ler', overrides));
}
