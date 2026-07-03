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
  // Aguardar 1 segundo para garantir que o trigger terminou antes de verificar.
  await new Promise((r) => setTimeout(r, 1000));

  // Verificar se o perfil foi criado (diagnóstico)
  const { data: perfil, error: perfilErr } = await supabase
    .from('profiles')
    .select('id, nome, empresa_id')
    .eq('id', data.user.id)
    .maybeSingle();

  if (perfilErr) {
    console.log('[Auth.registar] Aviso — erro ao verificar perfil:', perfilErr.message, perfilErr.code);
  } else if (!perfil) {
    console.log('[Auth.registar] Aviso — perfil ainda não visível (pode ser confirmação de e-mail pendente).');
  } else {
    console.log('[Auth.registar] ✅ Perfil confirmado:', perfil.nome, '| empresa_id:', perfil.empresa_id);
  }

  // Nota: se o Supabase tiver "Confirm email" activo, o utilizador precisa de
  // confirmar o e-mail antes de conseguir fazer login. O perfil só fica visível
  // após confirmação porque o trigger corre na inserção em auth.users (imediato),
  // mas o SELECT na política RLS pode bloquear se não houver sessão.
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

    // Perfil não encontrado — pode ser primeiro login após registo sem trigger
    // Retornar dados mínimos para não bloquear o utilizador
    return {
      id:         data.user.id,
      nome:       data.user.user_metadata?.nome ?? email.split('@')[0],
      email:      data.user.email ?? email,
      role:       'dono',
      estado:     'ativo',
      empresa_id: '',
    };
  }

  if (perfil.estado === 'suspenso') {
    await supabase.auth.signOut();
    throw new Error('A tua conta foi suspensa. Contacta o administrador.');
  }

  console.log('[Auth.entrar] Perfil carregado:', perfil.nome, '| role:', perfil.role);
  return perfil as PerfilUtilizador;
}

// ─── LOGOUT ───────────────────────────────────────────────────────────────────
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
    // Sessão existe mas sem perfil — retornar dados básicos
    return {
      id:         session.user.id,
      nome:       session.user.user_metadata?.nome ?? session.user.email?.split('@')[0] ?? 'Utilizador',
      email:      session.user.email ?? '',
      role:       'dono',
      estado:     'ativo',
      empresa_id: '',
    };
  }

  return perfil as PerfilUtilizador;
}

// ─── RECUPERAR SENHA ──────────────────────────────────────────────────────────
export async function recuperarSenha(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw new Error(traduzirErro(error.message));
}
