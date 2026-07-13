import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { registar } from '@/services/auth.service';
import { COLORS, SPACING, RADIUS } from '@/constants';

type Step = 1 | 2;

export default function RegisterScreen() {
  const [step,    setStep]   = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [erro,    setErro]   = useState('');
  const [form,    setForm]   = useState({
    nome:          '',
    email:         '',
    password:      '',
    confirmar:     '',
    empresa_nome:  '',
    empresa_setor: '',
    moeda:         'AOA' as 'AOA' | 'USD',
  });

  const setField = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErro('');
  };

  // ─── Validação passo 1 ──────────────────────────────────────────────────────
  const validarStep1 = (): string => {
    if (!form.nome.trim())           return 'Insere o teu nome completo.';
    if (!form.email.trim())          return 'Insere o teu e-mail.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                     return 'E-mail inválido.';
    if (form.password.length < 8)    return 'A senha precisa de pelo menos 8 caracteres.';
    if (!/[A-Z]/.test(form.password)) return 'A senha precisa de pelo menos uma letra maiúscula.';
    if (!/[0-9]/.test(form.password)) return 'A senha precisa de pelo menos um número.';
    if (form.password !== form.confirmar) return 'As senhas não coincidem.';
    return '';
  };

  const avancar = () => {
    const e = validarStep1();
    if (e) { setErro(e); return; }
    setErro('');
    setStep(2);
  };

  // ─── Submissão ──────────────────────────────────────────────────────────────
  const submeter = async () => {
    if (!form.empresa_nome.trim())  { setErro('Insere o nome da empresa.'); return; }
    if (!form.empresa_setor.trim()) { setErro('Escolhe o setor de actividade.'); return; }

    setLoading(true);
    setErro('');

    try {
      console.log('[Registo] A criar conta para:', form.email);

      await registar({
        nome:          form.nome.trim(),
        email:         form.email.trim().toLowerCase(),
        password:      form.password,
        empresa_nome:  form.empresa_nome.trim(),
        empresa_setor: form.empresa_setor,
        moeda:         form.moeda,
      });

      console.log('[Registo] Conta criada com sucesso!');

      router.replace({
        pathname: '/auth/login',
        params: { msg: 'Conta criada com sucesso! Faz login para entrar.' },
      });

    } catch (e: any) {
      console.log('[Registo] Erro:', e?.message);
      setErro(e?.message ?? 'Não foi possível criar a conta. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  };

  const SETORES = [
    'Retalho', 'Serviços', 'Alimentação', 'Saúde',
    'Educação', 'Construção', 'Tecnologia', 'Outro',
  ];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header com passos */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => step === 2 ? setStep(1) : router.back()}>
            <Text style={styles.back}>‹ Voltar</Text>
          </TouchableOpacity>
          <View style={styles.stepsRow}>
            <View style={[styles.stepDot, step >= 1 && styles.stepDotActive]} />
            <View style={[styles.stepLine, step >= 2 && styles.stepLineActive]} />
            <View style={[styles.stepDot, step >= 2 && styles.stepDotActive]} />
          </View>
          <Text style={styles.stepLbl}>{step}/2</Text>
        </View>

        <Text style={styles.titulo}>
          {step === 1 ? '👤 A tua conta' : '🏢 A tua empresa'}
        </Text>
        <Text style={styles.subtitulo}>
          {step === 1 ? 'Cria as tuas credenciais de acesso' : 'Informa os dados da empresa'}
        </Text>

        {/* Banner de erro */}
        {erro ? (
          <View style={styles.erroBanner}>
            <Text style={styles.erroTxt}>⚠ {erro}</Text>
          </View>
        ) : null}

        {/* ── PASSO 1 ── */}
        {step === 1 && (
          <View style={styles.form}>
            <Campo
              label="NOME COMPLETO"
              value={form.nome}
              onChange={setField('nome')}
              placeholder="Ex: João Manuel"
              autoCapitalize="words"
            />
            <Campo
              label="E-MAIL"
              value={form.email}
              onChange={setField('email')}
              placeholder="email@empresa.ao"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Campo
              label="SENHA"
              value={form.password}
              onChange={setField('password')}
              placeholder="Mínimo 8 caracteres"
              secureTextEntry
            />
            <Campo
              label="CONFIRMAR SENHA"
              value={form.confirmar}
              onChange={setField('confirmar')}
              placeholder="Repete a senha"
              secureTextEntry
            />

            {/* Indicadores de força da senha */}
            <View style={styles.senhaHints}>
              {[
                { ok: form.password.length >= 8, txt: '8 ou mais caracteres' },
                { ok: /[A-Z]/.test(form.password), txt: 'Uma letra maiúscula' },
                { ok: /[0-9]/.test(form.password), txt: 'Um número' },
                { ok: form.password === form.confirmar && form.confirmar.length > 0, txt: 'Senhas iguais' },
              ].map((h) => (
                <Text key={h.txt} style={{ color: h.ok ? COLORS.success : COLORS.gray, fontSize: 12 }}>
                  {h.ok ? '✓' : '○'} {h.txt}
                </Text>
              ))}
            </View>

            <TouchableOpacity style={styles.btn} onPress={avancar} activeOpacity={0.85}>
              <Text style={styles.btnTxt}>Continuar →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* ── PASSO 2 ── */}
        {step === 2 && (
          <View style={styles.form}>
            <Campo
              label="NOME DA EMPRESA"
              value={form.empresa_nome}
              onChange={setField('empresa_nome')}
              placeholder="Ex: Loja Central Lda"
              autoCapitalize="words"
            />

            {/* Setor */}
            <View style={styles.field}>
              <Text style={styles.label}>SETOR DE ACTIVIDADE</Text>
              <View style={styles.setoresGrid}>
                {SETORES.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[
                      styles.setorChip,
                      form.empresa_setor === s && styles.setorChipActivo,
                    ]}
                    onPress={() => setField('empresa_setor')(s)}
                  >
                    <Text style={[
                      styles.setorTxt,
                      form.empresa_setor === s && styles.setorTxtActivo,
                    ]}>
                      {s}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Moeda */}
            <View style={styles.field}>
              <Text style={styles.label}>MOEDA PADRÃO</Text>
              <View style={styles.moedaRow}>
                {(['AOA', 'USD'] as const).map((m) => (
                  <TouchableOpacity
                    key={m}
                    style={[styles.moedaBtn, form.moeda === m && styles.moedaBtnActivo]}
                    onPress={() => setField('moeda')(m)}
                  >
                    <Text style={[styles.moedaTxt, form.moeda === m && styles.moedaTxtActivo]}>
                      {m === 'AOA' ? '🇦🇴 Kwanza (Kz)' : '🇺🇸 Dólar ($)'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <TouchableOpacity
              style={[styles.btn, loading && styles.btnOff]}
              onPress={submeter}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.btnTxt}>🚀 Criar conta grátis</Text>
              }
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.termos}>
          Ao criar conta accepts os Termos de Serviço da X Business.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ─── Componente Campo ─────────────────────────────────────────────────────────
function Campo({
  label, value, onChange, ...props
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  [key: string]: any;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        placeholderTextColor={COLORS.gray}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container:       { flex: 1, backgroundColor: COLORS.dark },
  content:         { paddingHorizontal: SPACING.lg, paddingBottom: 48 },
  header:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 56, paddingBottom: SPACING.lg },
  back:            { color: COLORS.primary, fontSize: 15, width: 70 },
  stepsRow:        { flexDirection: 'row', alignItems: 'center' },
  stepDot:         { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.dark3, borderWidth: 2, borderColor: COLORS.dark3 },
  stepDotActive:   { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepLine:        { width: 40, height: 2, backgroundColor: COLORS.dark3 },
  stepLineActive:  { backgroundColor: COLORS.primary },
  stepLbl:         { color: COLORS.grayLight, fontSize: 12, width: 30, textAlign: 'right' },
  titulo:          { fontSize: 26, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  subtitulo:       { fontSize: 14, color: COLORS.grayLight, marginBottom: SPACING.lg },
  erroBanner:      { backgroundColor: COLORS.danger + '22', borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md },
  erroTxt:         { color: COLORS.danger, fontSize: 13 },
  form:            { gap: SPACING.md },
  field:           { gap: 6 },
  label:           { fontSize: 11, color: COLORS.grayLight, fontWeight: '700', letterSpacing: 0.8 },
  input:           { backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  senhaHints:      { gap: 4 },
  setoresGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  setorChip:       { paddingHorizontal: 12, paddingVertical: 8, backgroundColor: COLORS.dark3, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: 'transparent' },
  setorChipActivo: { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '22' },
  setorTxt:        { color: COLORS.grayLight, fontSize: 13 },
  setorTxtActivo:  { color: COLORS.primary, fontWeight: '700' },
  moedaRow:        { gap: SPACING.sm },
  moedaBtn:        { padding: SPACING.md, backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, borderWidth: 1.5, borderColor: 'transparent' },
  moedaBtnActivo:  { borderColor: COLORS.primary, backgroundColor: COLORS.primary + '22' },
  moedaTxt:        { color: COLORS.grayLight, fontSize: 14 },
  moedaTxtActivo:  { color: COLORS.primary, fontWeight: '700' },
  btn:             { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: 'center', marginTop: SPACING.sm },
  btnOff:          { opacity: 0.6 },
  btnTxt:          { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  termos:          { textAlign: 'center', color: COLORS.gray, fontSize: 11, marginTop: SPACING.lg, lineHeight: 17 },
});
