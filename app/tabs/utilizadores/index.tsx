import { useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  TextInput, ActivityIndicator, Alert,
} from 'react-native';
import { router } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { PermissaoGuard } from '@/components/ui/PermissaoGuard';
import { useAuthStore } from '@/store/auth.store';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { User, Role } from '@/types';

function useUtilizadores(filtros?: { role?: Role }) {
  return useQuery<User[]>({
    queryKey: ['utilizadores', filtros],
    queryFn: () => authService.listarUtilizadores(filtros),
  });
}

export default function UtilizadoresScreen() {
  const { eDono, eGerente, user: eu } = useAuthStore();
  const [search,    setSearch]  = useState('');
  const [roleFilter, setRole]   = useState<Role | ''>('');
  const qc = useQueryClient();

  const { data, isLoading } = useUtilizadores(roleFilter ? { role: roleFilter } : undefined);

  const suspender = useMutation({
    mutationFn: (id: string) => authService.suspenderUtilizador(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['utilizadores'] }),
  });

  const filtrados = (data ?? []).filter((u) =>
    u.nome.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const ROLES: Array<{ label: string; value: Role | '' }> = [
    { label: 'Todos',       value: '' },
    { label: '👑 Donos',   value: 'dono' },
    { label: '🏢 Gerentes', value: 'gerente' },
    { label: '👤 Funcionários', value: 'funcionario' },
    { label: '🛍️ Clientes', value: 'cliente' },
  ];

  const estadoCor = {
    ativo: COLORS.success, inativo: COLORS.gray,
    suspenso: COLORS.danger, pendente: COLORS.warning,
  };

  const confirmarSuspender = (u: User) => {
    Alert.alert(
      'Suspender utilizador',
      `Tem a certeza que quer suspender ${u.nome}? O acesso será imediatamente bloqueado.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Suspender', style: 'destructive', onPress: () => suspender.mutate(u.id) },
      ]
    );
  };

  const renderItem = ({ item: u }: { item: User }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/tabs/utilizadores/${u.id}` as any)}
    >
      <View style={styles.cardAvatar}>
        <Text style={styles.cardAvatarTxt}>{u.nome[0].toUpperCase()}</Text>
      </View>

      <View style={styles.cardInfo}>
        <View style={styles.cardTop}>
          <Text style={styles.cardNome}>{u.nome}</Text>
          {u.id === eu?.id && <Text style={styles.euTag}>Eu</Text>}
        </View>
        <Text style={styles.cardEmail}>{u.email}</Text>
        <View style={styles.cardFooter}>
          <RoleBadge role={u.role} />
          <View style={[styles.estadoDot, { backgroundColor: estadoCor[u.estado] ?? COLORS.gray }]} />
          <Text style={[styles.estadoTxt, { color: estadoCor[u.estado] ?? COLORS.gray }]}>
            {u.estado}
          </Text>
        </View>
      </View>

      {eDono() && u.id !== eu?.id && u.estado === 'ativo' && (
        <TouchableOpacity
          style={styles.suspenderBtn}
          onPress={() => confirmarSuspender(u)}
        >
          <Text style={styles.suspenderTxt}>🚫</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Utilizadores</Text>
        <PermissaoGuard roles={['dono', 'gerente']} silencioso>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => router.push('/tabs/utilizadores/convidar' as any)}
          >
            <Text style={styles.addTxt}>+ Convidar</Text>
          </TouchableOpacity>
        </PermissaoGuard>
      </View>

      <TextInput
        style={styles.search}
        placeholder="Pesquisar por nome ou e-mail…"
        placeholderTextColor={COLORS.gray}
        value={search}
        onChangeText={setSearch}
      />

      {/* Filtro de role */}
      <FlatList
        horizontal
        data={ROLES}
        keyExtractor={(r) => r.value}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        renderItem={({ item: r }) => (
          <TouchableOpacity
            style={[styles.filterChip, roleFilter === r.value && styles.filterChipActive]}
            onPress={() => setRole(r.value)}
          >
            <Text style={[styles.filterTxt, roleFilter === r.value && styles.filterTxtActive]}>
              {r.label}
            </Text>
          </TouchableOpacity>
        )}
      />

      {isLoading ? (
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(u) => u.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.empty}>Nenhum utilizador encontrado.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { flexDirection: 'row', alignItems: 'center', padding: SPACING.lg, paddingTop: 56, gap: SPACING.sm },
  back: { fontSize: 28, color: COLORS.primary, width: 32 },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: COLORS.white },
  addBtn: { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: 8, borderRadius: RADIUS.full },
  addTxt: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  search: { marginHorizontal: SPACING.lg, backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 10, fontSize: 14, marginBottom: SPACING.sm },
  filterRow: { paddingHorizontal: SPACING.lg, gap: SPACING.sm, paddingBottom: SPACING.sm },
  filterChip: { paddingHorizontal: 12, paddingVertical: 7, backgroundColor: COLORS.dark3, borderRadius: RADIUS.full },
  filterChipActive: { backgroundColor: COLORS.primary },
  filterTxt: { color: COLORS.grayLight, fontSize: 12 },
  filterTxtActive: { color: COLORS.white, fontWeight: '700' },
  list: { paddingHorizontal: SPACING.lg, paddingBottom: 40, gap: SPACING.sm },
  card: { flexDirection: 'row', backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', gap: SPACING.md },
  cardAvatar: { width: 46, height: 46, borderRadius: 23, backgroundColor: COLORS.primary + '33', alignItems: 'center', justifyContent: 'center' },
  cardAvatarTxt: { fontSize: 20, fontWeight: '700', color: COLORS.primary },
  cardInfo: { flex: 1, gap: 3 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  cardNome: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  euTag: { fontSize: 10, backgroundColor: COLORS.accent + '33', color: COLORS.accent, paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.full, fontWeight: '700' },
  cardEmail: { fontSize: 12, color: COLORS.grayLight },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  estadoDot: { width: 6, height: 6, borderRadius: 3 },
  estadoTxt: { fontSize: 11, fontWeight: '600' },
  suspenderBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  suspenderTxt: { fontSize: 18 },
  empty: { textAlign: 'center', color: COLORS.grayLight, marginTop: 40, fontSize: 14 },
});
