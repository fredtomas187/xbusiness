import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert, TextInput } from 'react-native';
import { useState } from 'react';
import { useWallet, useHistoricoWallet, useTransferirWallet } from '@/hooks/useWallet';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { TransacaoWallet } from '@/types';

export default function WalletScreen() {
  const { data: wallet, isLoading } = useWallet();
  const { data: historico } = useHistoricoWallet();
  const transferir = useTransferirWallet();
  const [email, setEmail] = useState('');
  const [valor, setValor] = useState('');
  const [showForm, setShowForm] = useState(false);

  const handleTransferir = async () => {
    if (!email || !valor) return Alert.alert('Erro', 'Preencha todos os campos.');
    try {
      await transferir.mutateAsync({ destinatario_email: email, valor: Number(valor) });
      setEmail(''); setValor(''); setShowForm(false);
      Alert.alert('Sucesso', 'Transferência realizada!');
    } catch (e: any) {
      Alert.alert('Erro', e.response?.data?.error ?? 'Falha na transferência.');
    }
  };

  const renderTrans = ({ item: t }: { item: TransacaoWallet }) => (
    <View style={styles.transRow}>
      <Text style={styles.transIcon}>{t.tipo === 'deposito' ? '⬇️' : t.tipo === 'saque' ? '⬆️' : '↔️'}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.transDesc}>{t.descricao}</Text>
        <Text style={styles.transData}>{new Date(t.criado_em).toLocaleDateString('pt-AO')}</Text>
      </View>
      <Text style={[styles.transValor, { color: ['deposito'].includes(t.tipo) ? COLORS.success : COLORS.danger }]}>
        {['deposito'].includes(t.tipo) ? '+' : '-'}Kz {t.valor.toLocaleString()}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>X Wallet</Text>
      </View>

      {isLoading ? <ActivityIndicator color={COLORS.primary} style={{ margin: 40 }} /> : (
        <View style={styles.saldoCard}>
          <Text style={styles.saldoLabel}>Saldo disponível</Text>
          <Text style={styles.saldo}>Kz {wallet?.saldo.toLocaleString() ?? '0'}</Text>
          <View style={styles.acoes}>
            <TouchableOpacity style={styles.acaoBtn} onPress={() => setShowForm(true)}>
              <Text style={styles.acaoTxt}>↔ Transferir</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {showForm && (
        <View style={styles.formCard}>
          <Text style={styles.formTitle}>Nova Transferência</Text>
          <TextInput style={styles.input} placeholder="E-mail do destinatário" value={email} onChangeText={setEmail} placeholderTextColor={COLORS.grayLight} keyboardType="email-address" autoCapitalize="none" />
          <TextInput style={styles.input} placeholder="Valor (Kz)" value={valor} onChangeText={setValor} placeholderTextColor={COLORS.grayLight} keyboardType="numeric" />
          <View style={{ flexDirection: 'row', gap: SPACING.sm }}>
            <TouchableOpacity style={[styles.formBtn, { backgroundColor: COLORS.dark3, flex: 1 }]} onPress={() => setShowForm(false)}>
              <Text style={[styles.formBtnTxt, { color: COLORS.grayLight }]}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.formBtn, { flex: 1 }]} onPress={handleTransferir} disabled={transferir.isPending}>
              <Text style={styles.formBtnTxt}>{transferir.isPending ? 'A enviar…' : 'Enviar'}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>Histórico</Text>
      <FlatList
        data={historico}
        keyExtractor={(t) => t.id}
        renderItem={renderTrans}
        contentContainerStyle={{ paddingHorizontal: SPACING.lg, paddingBottom: 40 }}
        ListEmptyComponent={<Text style={styles.empty}>Sem movimentos ainda.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { padding: SPACING.lg, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  saldoCard: { marginHorizontal: SPACING.lg, backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: SPACING.xl, marginBottom: SPACING.md },
  saldoLabel: { color: COLORS.primaryLight, fontSize: 13, fontWeight: '600' },
  saldo: { fontSize: 36, fontWeight: '900', color: COLORS.white, marginTop: 4 },
  acoes: { flexDirection: 'row', marginTop: SPACING.md, gap: SPACING.sm },
  acaoBtn: { backgroundColor: 'rgba(255,255,255,0.2)', paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.full },
  acaoTxt: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  formCard: { backgroundColor: COLORS.dark3, marginHorizontal: SPACING.lg, borderRadius: RADIUS.lg, padding: SPACING.lg, marginBottom: SPACING.md, gap: SPACING.sm },
  formTitle: { color: COLORS.white, fontSize: 16, fontWeight: '700', marginBottom: 4 },
  input: { backgroundColor: COLORS.dark2, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 14 },
  formBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center' },
  formBtnTxt: { color: COLORS.white, fontWeight: '700' },
  sectionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.grayLight, textTransform: 'uppercase', paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm, letterSpacing: 0.5 },
  transRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.sm },
  transIcon: { fontSize: 22 },
  transDesc: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  transData: { color: COLORS.grayLight, fontSize: 11, marginTop: 2 },
  transValor: { fontSize: 15, fontWeight: '700' },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40 },
});
