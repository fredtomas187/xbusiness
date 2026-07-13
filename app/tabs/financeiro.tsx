import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { useAuthStore } from '@/store/auth.store';
import { COLORS, SPACING, RADIUS, MOEDA_SIMBOLO } from '@/constants';

function useResumoFinanceiro() {
  return useQuery({
    queryKey: ['financeiro-resumo'],
    queryFn: () => api.get('/financeiro/resumo').then((r) => r.data),
    staleTime: 1000 * 60 * 2,
  });
}

function useTransacoes(tipo?: 'receita' | 'despesa') {
  return useQuery({
    queryKey: ['transacoes', tipo],
    queryFn: () => api.get('/financeiro/transacoes', { params: { tipo, limit: 20 } }).then((r) => r.data),
  });
}

export default function FinanceiroScreen() {
  const { user } = useAuthStore();
  const [tab, setTab] = useState<'todos' | 'receitas' | 'despesas'>('todos');
  const { data: resumo, isLoading: loadingResumo } = useResumoFinanceiro();
  const { data: transacoes, isLoading: loadingTrans } = useTransacoes(
    tab === 'receitas' ? 'receita' : tab === 'despesas' ? 'despesa' : undefined
  );
  const moeda = MOEDA_SIMBOLO[user?.empresa?.moeda ?? 'AOA'];

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Financeiro</Text>
      </View>

      {/* KPI Cards */}
      {loadingResumo ? (
        <ActivityIndicator color={COLORS.primary} style={{ margin: SPACING.lg }} />
      ) : (
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { borderLeftColor: COLORS.success }]}>
            <Text style={styles.kpiLabel}>Receitas</Text>
            <Text style={[styles.kpiValue, { color: COLORS.success }]}>
              {moeda} {(resumo?.receitas ?? 0).toLocaleString()}
            </Text>
          </View>
          <View style={[styles.kpiCard, { borderLeftColor: COLORS.danger }]}>
            <Text style={styles.kpiLabel}>Despesas</Text>
            <Text style={[styles.kpiValue, { color: COLORS.danger }]}>
              {moeda} {(resumo?.despesas ?? 0).toLocaleString()}
            </Text>
          </View>
        </View>
      )}

      {resumo && (
        <View style={styles.lucroCard}>
          <Text style={styles.lucroLabel}>Lucro do Mês</Text>
          <Text style={[styles.lucroValue, { color: resumo.lucro >= 0 ? COLORS.success : COLORS.danger }]}>
            {moeda} {resumo.lucro.toLocaleString()}
          </Text>
        </View>
      )}

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['todos', 'receitas', 'despesas'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
            onPress={() => setTab(t)}
          >
            <Text style={[styles.tabTxt, tab === t && styles.tabTxtActive]}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Transações */}
      <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 40 }}>
        {loadingTrans ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          (transacoes?.data ?? []).map((t: any) => (
            <View key={t.id} style={styles.transRow}>
              <View style={[styles.tipoDot, { backgroundColor: t.tipo === 'receita' ? COLORS.success : COLORS.danger }]} />
              <View style={{ flex: 1 }}>
                <Text style={styles.transDesc}>{t.descricao}</Text>
                <Text style={styles.transCat}>{t.categoria} · {t.data}</Text>
              </View>
              <Text style={[styles.transValor, { color: t.tipo === 'receita' ? COLORS.success : COLORS.danger }]}>
                {t.tipo === 'receita' ? '+' : '-'}{moeda} {t.valor.toLocaleString()}
              </Text>
            </View>
          ))
        )}
        {!loadingTrans && !(transacoes?.data?.length) && (
          <Text style={styles.empty}>Nenhuma transação encontrada.</Text>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { padding: SPACING.lg, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  kpiRow: { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  kpiCard: { flex: 1, backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md, borderLeftWidth: 3 },
  kpiLabel: { fontSize: 11, color: COLORS.grayLight, textTransform: 'uppercase', letterSpacing: 0.5 },
  kpiValue: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  lucroCard: { marginHorizontal: SPACING.lg, backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  lucroLabel: { color: COLORS.grayLight, fontSize: 14 },
  lucroValue: { fontSize: 20, fontWeight: '900' },
  tabs: { flexDirection: 'row', paddingHorizontal: SPACING.lg, gap: SPACING.sm, marginBottom: SPACING.md },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.dark3, alignItems: 'center' },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabTxt: { color: COLORS.grayLight, fontSize: 13 },
  tabTxtActive: { color: COLORS.white, fontWeight: '700' },
  list: { flex: 1, paddingHorizontal: SPACING.lg },
  transRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm, gap: SPACING.sm },
  tipoDot: { width: 8, height: 8, borderRadius: 4 },
  transDesc: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  transCat: { color: COLORS.grayLight, fontSize: 11, marginTop: 2 },
  transValor: { fontSize: 15, fontWeight: '700' },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40, fontSize: 14 },
});
