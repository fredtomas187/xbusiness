import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useFuncionarios } from '@/hooks/useRH';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { Funcionario } from '@/types';

const estadoCor = { ativo: COLORS.success, inativo: COLORS.danger, ferias: COLORS.warning };

export default function RHScreen() {
  const { data, isLoading } = useFuncionarios();

  const renderItem = ({ item: f }: { item: Funcionario }) => (
    <View style={styles.card}>
      <View style={styles.avatarSmall}>
        <Text style={styles.avatarTxt}>{f.nome[0]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.nome}>{f.nome}</Text>
        <Text style={styles.cargo}>{f.cargo} · {f.departamento}</Text>
      </View>
      <View>
        <Text style={styles.salario}>Kz {f.salario_base.toLocaleString()}</Text>
        <Text style={[styles.estado, { color: estadoCor[f.estado] }]}>{f.estado}</Text>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Recursos Humanos</Text>
        <TouchableOpacity style={styles.addBtn}>
          <Text style={styles.addTxt}>+ Novo</Text>
        </TouchableOpacity>
      </View>
      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(f) => f.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<Text style={styles.empty}>Nenhum funcionário registado.</Text>}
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
  addTxt: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  list: { padding: SPACING.lg, gap: SPACING.sm },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, gap: SPACING.md },
  avatarSmall: { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary + '44', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { color: COLORS.primary, fontWeight: '700', fontSize: 16 },
  nome: { color: COLORS.white, fontSize: 15, fontWeight: '600' },
  cargo: { color: COLORS.grayLight, fontSize: 12, marginTop: 2 },
  salario: { color: COLORS.white, fontSize: 14, fontWeight: '700', textAlign: 'right' },
  estado: { fontSize: 11, fontWeight: '600', textAlign: 'right', marginTop: 2 },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40 },
});
