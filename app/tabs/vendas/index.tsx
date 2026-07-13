import { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { useVendas } from '@/hooks/useVendas';
import { COLORS, SPACING, RADIUS, MOEDA_SIMBOLO } from '@/constants';
import { useAuthStore } from '@/store/auth.store';
import { Venda } from '@/types';

export default function VendasScreen() {
  const { data: vendas, isLoading, refetch } = useVendas();
  const { user } = useAuthStore();
  const [search, setSearch] = useState('');
  const moeda = MOEDA_SIMBOLO[user?.empresa?.moeda ?? 'AOA'];

  const filtradas = (vendas ?? []).filter((v) =>
    v.cliente?.nome?.toLowerCase().includes(search.toLowerCase()) ||
    v.id.includes(search)
  );

  const estadoCor = { pago: COLORS.success, pendente: COLORS.warning, cancelado: COLORS.danger };

  const renderVenda = ({ item }: { item: Venda }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/tabs/vendas/${item.id}` as any)}
    >
      <View style={styles.cardTop}>
        <Text style={styles.clienteNome}>{item.cliente?.nome ?? 'Cliente Avulso'}</Text>
        <Text style={[styles.estado, { color: estadoCor[item.estado] }]}>
          {item.estado.toUpperCase()}
        </Text>
      </View>
      <View style={styles.cardBottom}>
        <Text style={styles.data}>{new Date(item.criado_em).toLocaleDateString('pt-AO')}</Text>
        <Text style={styles.total}>{moeda} {item.total.toLocaleString()}</Text>
      </View>
      <Text style={styles.metodo}>{item.metodo_pagamento} · {item.itens?.length ?? 0} item(s)</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Vendas</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => router.push('/tabs/vendas/nova' as any)}>
          <Text style={styles.addBtnText}>+ Nova</Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Pesquisar por cliente ou ID…"
        placeholderTextColor={COLORS.grayLight}
        value={search}
        onChangeText={setSearch}
      />

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtradas}
          keyExtractor={(v) => v.id}
          renderItem={renderVenda}
          contentContainerStyle={styles.list}
          onRefresh={refetch}
          refreshing={isLoading}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhuma venda encontrada.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.full },
  addBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  search: { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 14 },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 32, gap: SPACING.sm },
  card: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  clienteNome: { fontSize: 15, fontWeight: '600', color: COLORS.white },
  estado: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  data: { fontSize: 12, color: COLORS.grayLight },
  total: { fontSize: 16, fontWeight: '700', color: COLORS.primary },
  metodo: { fontSize: 11, color: COLORS.gray, marginTop: 4 },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40, fontSize: 14 },
});
