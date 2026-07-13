import { useState, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
  ScrollView, ActivityIndicator,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { COLORS, SPACING, RADIUS } from '@/constants';

export default function LoginScreen() {
  const [email,   setEmail]   = useState('');
  const [senha,   setSenha]   = useState('');
  const [erro,    setErro]    = useState('');
  const [sucesso, setSucesso] = useState('');
  const [loading, setLoading] = useState(false);

  const login   = useAuthStore((s) => s.login);
  const params  = useLocalSearchParams<{ msg?: string }>();

  // Mostrar mensagem vinda do registo
  useEffect(() => {
    if (params.msg) setSucesso(params.msg);
  }, [params.msg]);

  const handleLogin = async () => {
    setErro('');
    setSucesso('');

    if (!email.trim()) { setErro('Insere o teu e-mail.'); return; }
    if (!senha)        { setErro('Insere a tua senha.'); return; }

    setLoading(true);
    try {
      console.log('[Login] A tentar entrar com:', email.trim().toLowerCase());
      await login(email.trim().toLowerCase(), senha);
      console.log('[Login] Sucesso — a redirigir para /tabs');
      router.replace('/tabs');
    } catch (e: any) {
      console.log('[Login] Erro:', e?.message);
      setErro(e?.message ?? 'Erro ao entrar. Tenta novamente.');
    } finally {
      setLoading(false);
    }
  };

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
        {/* Logo */}
        <View style={styles.brand}>
          <View style={styles.logoBox}>
            <Text style={styles.logoLetter}>X</Text>
          </View>
          <Text style={styles.brandName}>Business</Text>
          <Text style={styles.brandSub}>Gestão empresarial para Angola</Text>
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>Iniciar sessão</Text>

          {/* Banner de sucesso (vindo do registo) */}
          {sucesso ? (
            <View style={styles.sucessoBanner}>
              <Text style={styles.sucessoTxt}>✅ {sucesso}</Text>
            </View>
          ) : null}

          {/* Banner de erro */}
          {erro ? (
            <View style={styles.erroBanner}>
              <Text style={styles.erroTxt}>⚠ {erro}</Text>
            </View>
          ) : null}

          <View style={styles.field}>
            <Text style={styles.label}>E-MAIL</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={(v) => { setEmail(v); setErro(''); }}
              placeholder="nome@empresa.ao"
              placeholderTextColor={COLORS.gray}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>SENHA</Text>
            <TextInput
              style={styles.input}
              value={senha}
              onChangeText={(v) => { setSenha(v); setErro(''); }}
              placeholder="••••••••"
              placeholderTextColor={COLORS.gray}
              secureTextEntry
            />
          </View>

          <TouchableOpacity onPress={() => router.push('/auth/esqueci-senha')}>
            <Text style={styles.forgot}>Esqueceste a senha?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnOff]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.btnTxt}>Entrar</Text>
            }
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.divLine} />
            <Text style={styles.divTxt}>ou</Text>
            <View style={styles.divLine} />
          </View>

          <TouchableOpacity
            style={styles.btnSecondary}
            onPress={() => router.push('/auth/register')}
          >
            <Text style={styles.btnSecondaryTxt}>Criar conta nova</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container:        { flex: 1, backgroundColor: COLORS.dark },
  content:          { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  brand:            { alignItems: 'center', paddingTop: 80, paddingBottom: SPACING.xl },
  logoBox:          { width: 72, height: 72, backgroundColor: COLORS.primary, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm },
  logoLetter:       { fontSize: 44, fontWeight: '900', color: COLORS.white, lineHeight: 50 },
  brandName:        { fontSize: 26, fontWeight: '800', color: COLORS.white },
  brandSub:         { fontSize: 13, color: COLORS.grayLight, marginTop: 4 },
  form:             { backgroundColor: COLORS.dark3, borderRadius: RADIUS.xl, padding: SPACING.lg, gap: SPACING.md },
  formTitle:        { fontSize: 20, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  sucessoBanner:    { backgroundColor: COLORS.success + '22', borderRadius: RADIUS.md, padding: SPACING.md },
  sucessoTxt:       { color: COLORS.success, fontSize: 13 },
  erroBanner:       { backgroundColor: COLORS.danger + '22', borderRadius: RADIUS.md, padding: SPACING.md },
  erroTxt:          { color: COLORS.danger, fontSize: 13 },
  field:            { gap: 6 },
  label:            { fontSize: 11, color: COLORS.grayLight, fontWeight: '700', letterSpacing: 0.8 },
  input:            { backgroundColor: COLORS.dark2, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  forgot:           { color: COLORS.primary, fontSize: 13, textAlign: 'right', marginTop: -4 },
  btn:              { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: 'center' },
  btnOff:           { opacity: 0.6 },
  btnTxt:           { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  divider:          { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  divLine:          { flex: 1, height: 1, backgroundColor: COLORS.dark2 },
  divTxt:           { color: COLORS.gray, fontSize: 12 },
  btnSecondary:     { borderWidth: 1.5, borderColor: COLORS.dark2, borderRadius: RADIUS.md, paddingVertical: 13, alignItems: 'center' },
  btnSecondaryTxt:  { color: COLORS.white, fontWeight: '600', fontSize: 15 },
});
