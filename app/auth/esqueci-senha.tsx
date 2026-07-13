import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { recuperarSenha } from '@/services/auth.service';
import { COLORS, SPACING, RADIUS } from '@/constants';

export default function EsqueciSenhaScreen() {
  const [email,   setEmail]   = useState('');
  const [loading, setLoading] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro,    setErro]    = useState('');

  const enviar = async () => {
    if (!email.trim()) { setErro('Insere o teu e-mail.'); return; }
    setLoading(true);
    setErro('');
    try {
      await recuperarSenha(email.trim().toLowerCase());
      setEnviado(true);
    } catch (e: any) {
      setErro(e?.message ?? 'Erro ao enviar e-mail.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Text style={styles.backTxt}>‹ Voltar</Text>
      </TouchableOpacity>

      <Text style={styles.titulo}>🔒 Recuperar senha</Text>

      {!enviado ? (
        <View style={styles.form}>
          <Text style={styles.desc}>
            Insere o e-mail da tua conta. Vais receber um link para definir uma nova senha.
          </Text>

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
            />
          </View>

          <TouchableOpacity
            style={[styles.btn, loading && styles.btnOff]}
            onPress={enviar}
            disabled={loading}
          >
            {loading
              ? <ActivityIndicator color={COLORS.white} />
              : <Text style={styles.btnTxt}>Enviar link de recuperação</Text>
            }
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.successCard}>
          <Text style={styles.successIcon}>📧</Text>
          <Text style={styles.successTitulo}>E-mail enviado!</Text>
          <Text style={styles.successDesc}>
            Verifica a caixa de entrada de {email}.{'\n'}
            Clica no link para definir uma nova senha.
          </Text>
          <TouchableOpacity style={styles.btn} onPress={() => router.replace('/auth/login')}>
            <Text style={styles.btnTxt}>Voltar ao login</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container:    { flex: 1, backgroundColor: COLORS.dark, padding: SPACING.lg, paddingTop: 56 },
  backBtn:      { marginBottom: SPACING.lg },
  backTxt:      { color: COLORS.primary, fontSize: 15 },
  titulo:       { fontSize: 26, fontWeight: '800', color: COLORS.white, marginBottom: SPACING.lg },
  form:         { gap: SPACING.md },
  desc:         { color: COLORS.grayLight, fontSize: 14, lineHeight: 21 },
  erroBanner:   { backgroundColor: COLORS.danger + '22', borderRadius: RADIUS.md, padding: SPACING.md },
  erroTxt:      { color: COLORS.danger, fontSize: 13 },
  field:        { gap: 6 },
  label:        { fontSize: 11, color: COLORS.grayLight, fontWeight: '700', letterSpacing: 0.8 },
  input:        { backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  btn:          { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: 'center', marginTop: SPACING.sm },
  btnOff:       { opacity: 0.6 },
  btnTxt:       { color: COLORS.white, fontWeight: '700', fontSize: 16 },
  successCard:  { alignItems: 'center', gap: SPACING.md, marginTop: SPACING.xl },
  successIcon:  { fontSize: 56 },
  successTitulo:{ fontSize: 22, fontWeight: '800', color: COLORS.white },
  successDesc:  { color: COLORS.grayLight, fontSize: 14, textAlign: 'center', lineHeight: 22 },
});
