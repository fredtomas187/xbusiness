import { useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { COLORS, SPACING, RADIUS } from '@/constants';

function useAnuncios(search?: string) {
  return useQuery({
    queryKey: ['marketplace', search],
    queryFn: () => api.get('/marketplace', { params: { search } }).then((r) => r.data),
  });
}

export default function MarketplaceScreen() {
  const [search, setSearch] = useState('');
  const { data, isLoading } = useAnuncios(search);

  const renderItem = ({ item: a }: { item: any }) => (
    <View style={styles.card}>
      <View style={styles.cardImg}>
        <Text style={{ fontSize: 28 }}>📦</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.cardTitle}>{a.titulo}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{a.descricao}</Text>
        <Text style={styles.cardEmpresa}>{a.empresa?.nome}</Text>
      </View>
      <View>
        <Text style={styles.cardPreco}>Kz {a.preco.toLocaleString()}</Text>
        <TouchableOpacity style={styles.pedirBtn}>
          <Text style={styles.pedirTxt}>Pedir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Marketplace B2B</Text>
      </View>
      <TextInput
        style={styles.search}
        placeholder="Pesquisar produtos e serviços…"
        placeholderTextColor={COLORS.grayLight}
        value={search}
        onChangeText={setSearch}
      />
      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(a) => a.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🏪</Text>
              <Text style={styles.empty}>Nenhum anúncio encontrado.</Text>
              <Text style={styles.emptySub}>Seja o primeiro a publicar!</Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { padding: SPACING.lg, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  search: { marginHorizontal: SPACING.lg, marginBottom: SPACING.md, backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 14 },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 40, gap: SPACING.sm },
  card: { flexDirection: 'row', backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, gap: SPACING.md, alignItems: 'center' },
  cardImg: { width: 60, height: 60, backgroundColor: COLORS.dark2, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
  cardDesc: { color: COLORS.grayLight, fontSize: 12, marginTop: 2 },
  cardEmpresa: { color: COLORS.primary, fontSize: 11, marginTop: 4 },
  cardPreco: { color: COLORS.white, fontSize: 15, fontWeight: '700', textAlign: 'right' },
  pedirBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.md, paddingVertical: 6, paddingHorizontal: SPACING.sm, marginTop: 6 },
  pedirTxt: { color: COLORS.white, fontSize: 12, fontWeight: '700', textAlign: 'center' },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: SPACING.md },
  empty: { color: COLORS.grayLight, fontSize: 16, fontWeight: '600' },
  emptySub: { color: COLORS.gray, fontSize: 13, marginTop: 4 },
});
