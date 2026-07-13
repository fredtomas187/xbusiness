import { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  ActivityIndicator, Alert, ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { Role, ROLE_LABELS, ROLE_DESCRICOES, ROLE_CORES } from '@/types';

const ROLES_CONVITE: Role[] = ['gerente', 'funcionario', 'cliente'];

export default function ConvidarScreen() {
  const { eDono } = useAuthStore();
  const [email,   setEmail]   = useState('');
  const [role,    setRole]    = useState<Role>('funcionario');
  const [loading, setLoading] = useState(false);
  const [link,    setLink]    = useState('');

  const enviar = async () => {
    if (!email.trim()) { Alert.alert('Erro', 'Insira um e-mail.'); return; }
    setLoading(true);
    try {
      const resultado = await authService.enviarConvite(email.trim().toLowerCase(), role);
      setLink(resultado.link ?? '');
      Alert.alert(
        '✅ Convite criado!',
        `O convite para ${email} foi criado com sucesso.\n\nPartilhe o link com o convidado.`,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.error ?? 'Não foi possível criar o convite.');
    } finally {
      setLoading(false);
    }
  };

  // Donos podem convidar qualquer role; Gerentes só funcionários e clientes
  const rolesDisponiveis = eDono() ? ROLES_CONVITE : ROLES_CONVITE.filter((r) => r !== 'gerente');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹ Voltar</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.title}>Convidar utilizador</Text>
      <Text style={styles.subtitle}>
        O convidado receberá um link para criar a sua conta e juntar-se à empresa.
      </Text>

      {/* E-mail */}
      <View style={styles.field}>
        <Text style={styles.label}>E-mail do convidado</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="nome@email.com"
          placeholderTextColor={COLORS.gray}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {/* Selecção de role */}
      <Text style={[styles.label, { marginBottom: SPACING.sm }]}>Perfil a atribuir</Text>
      <View style={styles.rolesGrid}>
        {rolesDisponiveis.map((r) => (
          <TouchableOpacity
            key={r}
            style={[styles.roleCard, role === r && { borderColor: ROLE_CORES[r] }]}
            onPress={() => setRole(r)}
          >
            <View style={[styles.roleCheck, role === r && { backgroundColor: ROLE_CORES[r] }]}>
              {role === r && <Text style={styles.roleCheckMark}>✓</Text>}
            </View>
            <RoleBadge role={r} size="md" />
            <Text style={styles.roleDesc}>{ROLE_DESCRICOES[r]}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Permissões do role seleccionado */}
      <View style={styles.permissaoCard}>
        <Text style={styles.permissaoTitle}>O que pode fazer como {ROLE_LABELS[role]}:</Text>
        {PERMISSAO_RESUMO[role].map((p) => (
          <View key={p} style={styles.permissaoRow}>
            <Text style={styles.permissaoCheck}>✓</Text>
            <Text style={styles.permissaoTxt}>{p}</Text>
          </View>
        ))}
        {PERMISSAO_BLOQUEADO[role].map((p) => (
          <View key={p} style={styles.permissaoRow}>
            <Text style={styles.permissaoCross}>✕</Text>
            <Text style={[styles.permissaoTxt, { color: COLORS.gray }]}>{p}</Text>
          </View>
        ))}
      </View>

      <TouchableOpacity
        style={[styles.btn, loading && styles.btnOff]}
        onPress={enviar}
        disabled={loading}
      >
        {loading
          ? <ActivityIndicator color={COLORS.white} />
          : <Text style={styles.btnTxt}>Enviar convite</Text>
        }
      </TouchableOpacity>
    </ScrollView>
  );
}

const PERMISSAO_RESUMO: Record<Role, string[]> = {
  dono:        [],
  gerente:     ['Gerir vendas e compras','Ver e processar salários','Criar relatórios','Convidar funcionários'],
  funcionario: ['Registar vendas no POS','Consultar produtos e stock','Adicionar clientes'],
  cliente:     ['Ver as suas faturas','Usar a X Wallet','Pesquisar no marketplace'],
};
const PERMISSAO_BLOQUEADO: Record<Role, string[]> = {
  dono:        [],
  gerente:     ['Eliminar dados','Alterar configurações da empresa','Gerir permissões'],
  funcionario: ['Ver finanças','Gerir RH','Acesso à IA','Eliminar registos'],
  cliente:     ['Ver dados da empresa','Gerir stock','Processar salários'],
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  content: { paddingHorizontal: SPACING.lg, paddingBottom: 40 },
  header: { paddingTop: 56, marginBottom: SPACING.md },
  back: { color: COLORS.primary, fontSize: 15 },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.white, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.grayLight, lineHeight: 21, marginBottom: SPACING.lg },
  field: { gap: 6, marginBottom: SPACING.md },
  label: { fontSize: 12, color: COLORS.grayLight, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
  input: { backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 14, fontSize: 15 },
  rolesGrid: { gap: SPACING.sm, marginBottom: SPACING.lg },
  roleCard: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, gap: SPACING.sm, borderWidth: 2, borderColor: 'transparent' },
  roleCheck: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: COLORS.gray, alignSelf: 'flex-end', alignItems: 'center', justifyContent: 'center' },
  roleCheckMark: { color: COLORS.white, fontSize: 12, fontWeight: '900' },
  roleDesc: { fontSize: 12, color: COLORS.grayLight, lineHeight: 18 },
  permissaoCard: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.lg, gap: 6 },
  permissaoTitle: { fontSize: 13, fontWeight: '700', color: COLORS.white, marginBottom: 4 },
  permissaoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  permissaoCheck: { color: COLORS.success, fontSize: 13, fontWeight: '700', width: 14 },
  permissaoCross: { color: COLORS.danger, fontSize: 13, fontWeight: '700', width: 14 },
  permissaoTxt: { flex: 1, color: COLORS.grayLight, fontSize: 13 },
  btn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 15, alignItems: 'center' },
  btnOff: { opacity: 0.6 },
  btnTxt: { color: COLORS.white, fontWeight: '700', fontSize: 16 },
});
