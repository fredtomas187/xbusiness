import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { COLORS, SPACING, RADIUS } from '@/constants';

function useLancamentos() {
  return useQuery({
    queryKey: ['lancamentos'],
    queryFn: () => api.get('/contabilidade/lancamentos').then((r) => r.data),
  });
}

export default function ContabilidadeScreen() {
  const { data, isLoading } = useLancamentos();

  const renderItem = ({ item: l }: { item: any }) => (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.desc}>{l.descricao}</Text>
        <Text style={styles.contas}>{l.debito} / {l.credito}</Text>
        <Text style={styles.data}>{l.data}</Text>
      </View>
      <Text style={styles.valor}>Kz {l.valor.toLocaleString()}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Contabilidade</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addTxt}>+ Lançamento</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.atalhos}>
        {['Balancete', 'DRE', 'Balanço', 'Fluxo Caixa'].map((l) => (
          <TouchableOpacity key={l} style={styles.atalhoBtn}>
            <Text style={styles.atalhoTxt}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(l) => l.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum lançamento registado.</Text>}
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
  addTxt: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  atalhos: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.lg, gap: SPACING.sm, marginBottom: SPACING.md },
  atalhoBtn: { backgroundColor: COLORS.dark3, paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.full },
  atalhoTxt: { color: COLORS.grayLight, fontSize: 13 },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 40, gap: SPACING.sm },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md },
  desc: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  contas: { color: COLORS.grayLight, fontSize: 12, marginTop: 2 },
  data: { color: COLORS.gray, fontSize: 11, marginTop: 2 },
  valor: { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40 },
});
