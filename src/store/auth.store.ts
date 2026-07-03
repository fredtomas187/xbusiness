import { create } from 'zustand';
import { entrar, sair, obterSessaoActual, PerfilUtilizador } from '@/services/auth.service';
import { temPermissaoLocal } from '@/utils/permissoes';

type Role   = 'dono' | 'gerente' | 'funcionario' | 'cliente';
type Modulo = 'vendas' | 'compras' | 'rh' | 'financeiro' | 'contabilidade' |
              'wallet' | 'marketplace' | 'ia' | 'relatorios' | 'configuracoes' |
              'utilizadores' | 'produtos' | 'clientes';
type Acao   = 'ler' | 'criar' | 'editar' | 'eliminar' | 'exportar';

interface AuthState {
  user:            PerfilUtilizador | null;
  isLoading:       boolean;
  isAuthenticated: boolean;

  login:    (email: string, password: string) => Promise<void>;
  logout:   () => Promise<void>;
  carregar: () => Promise<void>;

  pode:         (modulo: Modulo, acao: Acao) => boolean;
  eDono:        () => boolean;
  eGerente:     () => boolean;
  eFuncionario: () => boolean;
  eCliente:     () => boolean;
  temRole:      (...roles: Role[]) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user:            null,
  isLoading:       true,
  isAuthenticated: false,

  // ─── Login ──────────────────────────────────────────────────────────────────
  login: async (email, password) => {
    const user = await entrar(email, password);
    set({ user, isAuthenticated: true });
  },

  // ─── Logout ─────────────────────────────────────────────────────────────────
  logout: async () => {
    await sair();
    set({ user: null, isAuthenticated: false });
  },

  // ─── Carregar sessão ao abrir a app ─────────────────────────────────────────
  carregar: async () => {
    set({ isLoading: true });
    try {
      const user = await obterSessaoActual();
      set({ user, isAuthenticated: !!user, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  // ─── Helpers de permissão ────────────────────────────────────────────────────
  pode: (modulo, acao) => {
    const { user } = get();
    if (!user) return false;
    return temPermissaoLocal(user.role, modulo, acao);
  },

  eDono:        () => get().user?.role === 'dono',
  eGerente:     () => get().user?.role === 'gerente',
  eFuncionario: () => get().user?.role === 'funcionario',
  eCliente:     () => get().user?.role === 'cliente',
  temRole:      (...roles) => roles.includes(get().user?.role as Role),
}));
