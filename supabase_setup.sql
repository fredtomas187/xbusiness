-- ═══════════════════════════════════════════════════════════════════════════════
-- SUPABASE SETUP — X Business
-- Executa este SQL no Supabase Dashboard → SQL Editor
-- ═══════════════════════════════════════════════════════════════════════════════

-- 1. Tabela de empresas
CREATE TABLE IF NOT EXISTS empresas (
  id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome      TEXT NOT NULL,
  setor     TEXT NOT NULL,
  moeda     TEXT NOT NULL DEFAULT 'AOA',
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabela de perfis (ligada ao Supabase Auth)
CREATE TABLE IF NOT EXISTS profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome        TEXT NOT NULL,
  email       TEXT NOT NULL,
  telefone    TEXT,
  role        TEXT NOT NULL DEFAULT 'dono'
                CHECK (role IN ('dono','gerente','funcionario','cliente')),
  estado      TEXT NOT NULL DEFAULT 'ativo'
                CHECK (estado IN ('ativo','inativo','suspenso')),
  empresa_id  UUID REFERENCES empresas(id),
  criado_em   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Row Level Security
ALTER TABLE empresas ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 4. Políticas: cada utilizador vê a sua empresa
CREATE POLICY "utilizador_ve_propria_empresa"
  ON empresas FOR SELECT
  USING (
    id = (SELECT empresa_id FROM profiles WHERE id = auth.uid())
  );

CREATE POLICY "utilizador_ve_proprio_perfil"
  ON profiles FOR SELECT
  USING (id = auth.uid());

CREATE POLICY "utilizador_cria_proprio_perfil"
  ON profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- 5. Permitir que utilizadores autenticados criem empresas
CREATE POLICY "utilizador_cria_empresa"
  ON empresas FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

-- 6. Permitir que o dono atualize a empresa
CREATE POLICY "dono_atualiza_empresa"
  ON empresas FOR UPDATE
  USING (
    id = (SELECT empresa_id FROM profiles WHERE id = auth.uid())
  );
