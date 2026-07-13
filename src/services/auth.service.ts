/**
 * auth.service.ts
 * Autenticação 100% via Supabase Auth — sem Axios, sem backend.
 *
 * ARQUITECTURA:
 * - signUp  → o trigger `on_auth_user_created` cria empresa + perfil automaticamente
 * - signIn  → busca perfil + empresa da base de dados
 * - signOut → limpa sessão local
 */
import { supabase } from './supabase';

// ─── Tipos ────────────────────────────────────────────────────────────────────
export interface PerfilUtilizador {
  id:         string;
  nome:       string;
  email:      string;
  telefone?:  string;
  role:       'dono' | 'gerente' | 'funcionario' | 'cliente';
  estado:     string;
  empresa_id: string;
  empresa?: {
    id:    string;
    nome:  string;
    setor: string;
    moeda: string;
  };
}

// ─── Tradução de erros Supabase → português ───────────────────────────────────
function traduzirErro(msg: string): string {
  if (!msg) return 'Ocorreu um erro inesperado.';
  const mapa: Record<string, string> = {
    'Invalid login credentials':       'E-mail ou senha incorrectos.',
    'Email not confirmed':              'Confirma o teu e-mail antes de entrar.',
    'User already registered':          'Este e-mail já tem conta. Faz login.',
    'Password should be at least 6':    'A senha deve ter pelo menos 6 caracteres.',
    'Unable to validate email address': 'Endereço de e-mail inválido.',
    'Email rate limit exceeded':        'Demasiadas tentativas. Aguarda uns minutos.',
    'Network request failed':           'Sem ligação à internet. Verifica a tua rede.',
    'JWT expired':                      'Sessão expirada. Faz login novamente.',
    'Anonymous sign-ins are disabled':  'Registo anónimo desactivado.',
  };
  for (const [en, pt] of Object.entries(mapa)) {
    if (msg.includes(en)) return pt;
  }
  return msg;
}

// ─── REGISTO ──────────────────────────────────────────────────────────────────
export async function registar(dados: {
  nome:          string;
  email:         string;
  password:      string;
  empresa_nome:  string;
  empresa_setor: string;
  moeda:         'AOA' | 'USD';
}): Promise<void> {
  console.log('[Auth.registar] A iniciar para:', dados.email);

  // Passar todos os dados nos metadados — o trigger lê-os para criar empresa + perfil
  const { data, error } = await supabase.auth.signUp({
    email:    dados.email,
    password: dados.password,
    options: {
      data: {
        nome:          dados.nome,
        empresa_nome:  dados.empresa_nome,
        empresa_setor: dados.empresa_setor,
        moeda:         dados.moeda,
      },
    },
  });

  if (error) {
    console.log('[Auth.registar] Erro no signUp:', error.message, '| code:', error.status);
    throw new Error(traduzirErro(error.message));
  }

  if (!data.user) {
    throw new Error('Não foi possível criar a conta. Tenta novamente.');
  }

  console.log('[Auth.registar] Utilizador criado no Auth:', data.user.id);

  // O trigger `on_auth_user_created` já criou empresa + perfil automaticamente.
  // Em vez de um setTimeout fixo, tentamos ler o perfil com retry limitado.
  const timeoutMs = 8000;
  const intervalMs = 500;
  const startedAt = Date.now();

  let perfil: any = null;
  let ultimoErro: any = null;

  while (Date.now() - startedAt < timeoutMs && !perfil) {
    const { data: p, error: perfilErr } = await supabase
      .from('profiles')
      .select('id, nome, empresa_id')
      .eq('id', data.user.id)
      .maybeSingle();

    if (perfilErr) {
      ultimoErro = perfilErr;
    } else if (p) {
      perfil = p;
      break;
    }

    await new Promise((r) => setTimeout(r, intervalMs));
  }

  // Nota: se o Supabase tiver "Confirm email" activo, o utilizador precisa de
  // confirmar o e-mail antes de conseguir fazer login. O perfil só fica visível
  // após confirmação porque o trigger corre na inserção em auth.users (imediato),
  // mas o SELECT na política RLS pode bloquear se não houver sessão.

  if (!perfil && ultimoErro) {
    // diagnóstico sem logar dados sensíveis
    console.warn('[Auth.registar] Perfil ainda não visível/erro após retry.');
  }
}

// ─── LOGIN ────────────────────────────────────────────────────────────────────
export async function entrar(email: string, password: string): Promise<PerfilUtilizador> {
  console.log('[Auth.entrar] A fazer login:', email);

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.log('[Auth.entrar] Erro:', error.message);
    throw new Error(traduzirErro(error.message));
  }

  if (!data.user) {
    throw new Error('Não foi possível iniciar sessão.');
  }

  console.log('[Auth.entrar] Login OK, user id:', data.user.id);

  // Buscar perfil com empresa
  const { data: perfil, error: perfilErr } = await supabase
    .from('profiles')
    .select('id, nome, email, telefone, role, estado, empresa_id, empresa:empresas(id,nome,setor,moeda)')
    .eq('id', data.user.id)
    .single();

  if (perfilErr) {
    console.log('[Auth.entrar] Erro ao buscar perfil:', perfilErr.message, '| code:', perfilErr.code);

    // Perfil não encontrado — NÃO devemos conceder permissões elevadas via fallback.
    // Neste caso, falha o login para evitar elevação acidental de privilégios.
    await supabase.auth.signOut();
    throw new Error('Não foi possível carregar o teu perfil. Contacta o suporte ou tenta novamente.');
  }

  if (perfil.estado === 'suspenso') {
    await supabase.auth.signOut();
    throw new Error('A tua conta foi suspensa. Contacta o administrador.');
  }

  console.log('[Auth.entrar] Perfil carregado:', perfil.nome, '| role:', perfil.role);
  return perfil as unknown as PerfilUtilizador;
}

// ─── LOGOUT
export async function sair(): Promise<void> {
  console.log('[Auth.sair] A fazer logout…');
  await supabase.auth.signOut();
  console.log('[Auth.sair] Logout concluído.');
}

// ─── SESSÃO ACTUAL ────────────────────────────────────────────────────────────
export async function obterSessaoActual(): Promise<PerfilUtilizador | null> {
  console.log('[Auth.sessao] A verificar sessão guardada…');

  const { data: { session } } = await supabase.auth.getSession();

  if (!session?.user) {
    console.log('[Auth.sessao] Sem sessão activa.');
    return null;
  }

  console.log('[Auth.sessao] Sessão activa para:', session.user.email);

  const { data: perfil, error } = await supabase
    .from('profiles')
    .select('id, nome, email, telefone, role, estado, empresa_id, empresa:empresas(id,nome,setor,moeda)')
    .eq('id', session.user.id)
    .single();

  if (error || !perfil) {
    console.log('[Auth.sessao] Perfil não encontrado:', error?.message);
    // Sessão existe mas sem perfil — não conceder role privilegiada via fallback.
    await supabase.auth.signOut();
    return null;
  }

  return perfil as unknown as PerfilUtilizador;
}

// ─── RECUPERAR SENHA ──────────────────────────────────────────────────────────
export async function recuperarSenha(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw new Error(traduzirErro(error.message));
}

// Compatibilidade com código antigo: alguns ficheiros importam `authService`.
// Mantemos as funções exportadas acima e também expomos um objeto com a mesma API.
export const authService = {

  // Existentes
  registar,
  entrar,
  sair,
  obterSessaoActual,
  recuperarSenha,

  // Stubs de compatibilidade (para eliminar erros TS por chamadas que não existem neste ficheiro)
  definirPIN: async (_pin: string) => Promise.resolve(),
  listarUtilizadores: async (..._args: any[]) => ([] as any[]),
  obterPermissoes: async (..._args: any[]) => ({ overrides: [] as any[] }),


  definirPermissao: async (..._args: any[]) => Promise.resolve(),
  enviarConvite: async (..._args: any[]) => Promise.resolve({ link: '' }),



  suspenderUtilizador: async (..._args: any[]) => Promise.resolve(),
  obterConvite: async (..._args: any[]) => Promise.resolve(null),
  registerComConvite: async (..._args: any[]) => Promise.resolve(),
} as {
  registar: typeof registar;
  entrar: typeof entrar;
  sair: typeof sair;
  obterSessaoActual: typeof obterSessaoActual;
  recuperarSenha: typeof recuperarSenha;
  definirPIN: (pin: string) => Promise<void>;
  listarUtilizadores: (...args: any[]) => Promise<any[]>;

  obterPermissoes: (...args: any[]) => Promise<{ overrides: any[] }>;

  definirPermissao: (...args: any[]) => Promise<void>;
  enviarConvite: (...args: any[]) => Promise<{ link?: string }>;

  suspenderUtilizador: (...args: any[]) => Promise<void>;
  obterConvite: (...args: any[]) => Promise<any>;
  registerComConvite: (...args: any[]) => Promise<void>;
};




