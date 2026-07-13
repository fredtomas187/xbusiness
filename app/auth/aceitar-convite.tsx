import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { authService } from '@/services/auth.service';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { Role, ROLE_DESCRICOES } from '@/types';

export default function AceitarConviteScreen() {
  const { token: tokenParam } = useLocalSearchParams<{ token?: string }>();

  const [token,    setToken]    = useState(tokenParam ?? '');
  const [convite,  setConvite]  = useState<any>(null);
  const [form,     setForm]     = useState({ nome: '', password: '', confirmar: '', telefone: '' });
  const [loading,  setLoading]  = useState(false);
  const [loadingConvite, setLoadingConvite] = useState(false);
  const [erro,     setErro]     = useState('');
  const [passo,    setPasso]    = useState<'token' | 'form'>(tokenParam ? 'form' : 'token');

  const set = (k: keyof typeof form) => (v: string) => { setForm((f) => ({...f, [k]: v})); setErro(''); };

  // Se chegou com token no URL, carregue logo o convite
  useEffect(() => {
    if (tokenParam) verificarToken(tokenParam);
  }, [tokenParam]);

  const verificarToken = async (t: string) => {
    setLoadingConvite(true);
    setErro('');
    try {
      const dados = await authService.obterConvite(t.trim());
      setConvite(dados);
      setToken(t.trim());
      setPasso('form');
    } catch (e: any) {
      setErro(e?.response?.data?.error ?? 'Convite inválido ou expirado.');
    } finally {
      setLoadingConvite(false);
    }
  };

  const registar = async () => {
    if (!form.nome.trim())  { setErro('Insira o seu nome.'); return; }
    if (form.password.length < 8) { setErro('Senha com mínimo 8 caracteres.'); return; }
    if (!/[A-Z]/.test(form.password)) { setErro('Senha precisa de uma letra maiúscula.'); return; }
    if (form.password !== form.confirmar) { setErro('As senhas não coincidem.'); return; }

    setLoading(true);
    try {
      await authService.registerComConvite({
        nome: form.nome, password: form.password,
        token, telefone: form.telefone || undefined,
      });
      router.replace({ pathname: '/auth/login', params: { msg: `Bem-vindo(a) à ${convite.empresa_nome}!` } });
    } catch (e: any) {
      setErro(e?.response?.data?.error ?? 'Erro ao aceitar convite.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">

        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={styles.back}>‹ Voltar</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.title}>🎟 Aceitar Convite</Text>

        {passo === 'token' && (
          <View style={styles.form}>
            <Text style={styles.desc}>
              Cole o código do convite que recebeu por e-mail para se juntar a uma empresa.
            </Text>
            <View style={styles.field}>
              <Text style={styles.label}>Código do convite</Text>
              <TextInput
                style={styles.input}
                value={token}
                onChangeText={(v) => { setToken(v); setErro(''); }}
                placeholder="Cole o código aqui…"
                placeholderTextColor={COLORS.gray}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            {erro ? <Text style={styles.erroTxt}>⚠ {erro}</Text> : null}
            <TouchableOpacity
              style={[styles.btn, (!token || loadingConvite) && styles.btnOff]}
              onPress={() => verificarToken(token)}
              disabled={!token || loadingConvite}
            >
              {loadingConvite
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.btnTxt}>Verificar convite</Text>
              }
            </TouchableOpacity>
          </View>
        )}

        {passo === 'form' && convite && (
          <View style={styles.form}>
            {/* Info do convite */}
            <View style={styles.conviteCard}>
              <Text style={styles.conviteEmpresa}>{convite.empresa_nome}</Text>
              <Text style={styles.conviteEmail}>Convite para: {convite.email}</Text>
              <View style={styles.conviteRole}>
                <Text style={styles.conviteRoleLbl}>O seu perfil será:</Text>
                <RoleBadge role={convite.role as Role} size="md" />
              </View>
              <Text style={styles.conviteDesc}>{ROLE_DESCRICOES[convite.role as Role]}</Text>
              <Text style={styles.conviteExpira}>
                Expira em: {new Date(convite.expira_em).toLocaleDateString('pt-AO')}
              </Text>
            </View>

            {erro ? (
              <View style={styles.erroBanner}>
                <Text style={styles.erroTxt}>⚠ {erro}</Text>
              </View>
            ) : null}

            <Field label="Nome completo" value={form.nome} onChange={set('nome')} placeholder="O seu nome" autoCapitalize="words" />
            <Field label="Telefone (opcional)" value={form.telefone} onChange={set('telefone')} placeholder="+244 9xx xxx xxx" keyboardType="phone-pad" />
            <Field label="Senha" value={form.password} onChange={set('password')} placeholder="Mín. 8 caracteres" secureTextEntry />
            <Field label="Confirmar senha" value={form.confirmar} onChange={set('confirmar')} placeholder="Repita a senha" secureTextEntry />

            <TouchableOpacity
              style={[styles.btn, loading && styles.btnOff]}
              onPress={registar}
              disabled={loading}
            >
              {loading
                ? <ActivityIndicator color={COLORS.white} />
                : <Text style={styles.btnTxt}>Entrar na empresa</Text>
              }
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Field({ label, ...props }: any) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput style={styles.input} placeholderTextColor={COLORS.gray} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: 40 },
  header: { paddingTop: 56, marginBottom: SPACING.md },
  back: { color: COLORS.primary, fontSize: 15 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.white, marginBottom: SPACING.lg },
  form: { gap: SPACING.md },
  desc: { color: COLORS.grayLight, fontSize: 14, lineHeight: 21 },
  conviteCard: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.lg, gap: SPACING.sm, borderLeftWidth: 3, borderLeftColor: COLORS.primary },
  conviteEmpresa: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  conviteEmail: { fontSize: 13, color: COLORS.grayLight },
  conviteRole: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: 4 },
  conviteRoleLbl: { fontSize: 13, color: COLORS.grayLight },
  conviteDesc: { fontSize: 12, color: COLORS.gray, lineHeight: 18 },
  conviteExpira: { fontSize: 11, color: COLORS.warning },
  erroBanner: { backgroundColor: COLORS.danger + '22', borderRadius: RADIUS.md, padding: SPACING.md },
  erroTxt: { color: COLORS.danger, fontSize: 13 },
  field: { gap: 6 },
  label: { fontSize: 12, color: COLORS.grayLight, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  btn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: 'center' },
  btnOff: { opacity: 0.6 },
  btnTxt: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
});
