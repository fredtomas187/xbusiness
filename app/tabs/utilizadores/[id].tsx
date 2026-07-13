import { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Switch, Alert,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { authService } from '@/services/auth.service';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { PermissaoGuard } from '@/components/ui/PermissaoGuard';
import { useAuthStore } from '@/store/auth.store';
import { COLORS, SPACING, RADIUS } from '@/constants';
import { Modulo, Acao } from '@/types';

const MODULOS_CONFIG: Array<{ modulo: Modulo; label: string; acoes: Acao[] }> = [
  { modulo: 'vendas',       label: '🛒 Vendas',       acoes: ['ler','criar','editar','eliminar','exportar'] },
  { modulo: 'compras',      label: '📦 Compras',      acoes: ['ler','criar','editar','eliminar'] },
  { modulo: 'rh',           label: '👥 RH',           acoes: ['ler','criar','editar'] },
  { modulo: 'financeiro',   label: '📊 Financeiro',   acoes: ['ler','criar','editar','exportar'] },
  { modulo: 'contabilidade',label: '📋 Contabilidade',acoes: ['ler','criar','exportar'] },
  { modulo: 'wallet',       label: '💳 Wallet',       acoes: ['ler','criar'] },
  { modulo: 'marketplace',  label: '🏪 Marketplace',  acoes: ['ler','criar','editar'] },
  { modulo: 'ia',           label: '🤖 IA',           acoes: ['ler'] },
  { modulo: 'relatorios',   label: '📈 Relatórios',   acoes: ['ler','exportar'] },
  { modulo: 'produtos',     label: '🏷️ Produtos',     acoes: ['ler','criar','editar','eliminar'] },
  { modulo: 'clientes',     label: '🧑‍🤝‍🧑 Clientes',   acoes: ['ler','criar','editar'] },
  { modulo: 'utilizadores', label: '👤 Utilizadores', acoes: ['ler','criar'] },
];

const ACAO_LABELS: Record<Acao, string> = {
  ler: 'Ler', criar: 'Criar', editar: 'Editar', eliminar: 'Eliminar', exportar: 'Exportar',
};

export default function UtilizadorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { eDono, user: eu } = useAuthStore();
  const qc = useQueryClient();
  const [expanded, setExpanded] = useState<Modulo | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['utilizador', id],
    queryFn: () => authService.listarUtilizadores().then((list) => list.find((u) => u.id === id)),
  });

  const { data: permData, isLoading: loadingPerms } = useQuery({
    queryKey: ['permissoes', id],
    queryFn: () => authService.obterPermissoes(id!),
    enabled: eDono() && !!id,
  });

  const togglePermissao = useMutation({
    mutationFn: ({ modulo, acao, permitido }: { modulo: string; acao: string; permitido: boolean }) =>
      authService.definirPermissao(id!, modulo, acao, permitido),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['permissoes', id] }),
  });

  const getOverride = (modulo: Modulo, acao: Acao): boolean | undefined => {
    const ov = (permData?.overrides ?? []).find(
      (o: any) => o.modulo === modulo && o.acao === acao
    );
    return ov?.permitido;
  };

  if (isLoading) return (
    <View style={styles.center}>
      <ActivityIndicator color={COLORS.primary} size="large" />
    </View>
  );

  if (!data) return (
    <View style={styles.center}>
      <Text style={styles.erroTxt}>Utilizador não encontrado.</Text>
    </View>
  );

  const isMe = data.id === eu?.id;
  const estadoCor = { ativo: COLORS.success, inativo: COLORS.gray, suspenso: COLORS.danger, pendente: COLORS.warning };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>‹ Voltar</Text>
        </TouchableOpacity>
      </View>

      {/* Perfil */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTxt}>{data.nome[0].toUpperCase()}</Text>
        </View>
        <Text style={styles.nome}>{data.nome}{isMe ? ' (Eu)' : ''}</Text>
        <Text style={styles.email}>{data.email}</Text>
        <View style={styles.badgesRow}>
          <RoleBadge role={data.role} size="md" />
          <View style={[styles.estadoBadge, { backgroundColor: estadoCor[data.estado] + '22' }]}>
            <Text style={[styles.estadoTxt, { color: estadoCor[data.estado] }]}>
              {data.estado.toUpperCase()}
            </Text>
          </View>
        </View>
        {data.departamento && <Text style={styles.depto}>{data.departamento}</Text>}
        {data.ultimo_login && (
          <Text style={styles.ultimoLogin}>
            Último acesso: {new Date(data.ultimo_login).toLocaleString('pt-AO')}
          </Text>
        )}
      </View>

      {/* Permissões granulares — só Dono vê, e não para si próprio */}
      <PermissaoGuard roles={['dono']} silencioso>
        {!isMe && data.role !== 'dono' && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Permissões personalizadas</Text>
            <Text style={styles.sectionSub}>
              Overrides individuais sobrepõem-se às permissões do perfil {data.role}.
            </Text>

            {loadingPerms ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: SPACING.md }} />
            ) : (
              MODULOS_CONFIG.map(({ modulo, label, acoes }) => (
                <View key={modulo} style={styles.moduloCard}>
                  <TouchableOpacity
                    style={styles.moduloHeader}
                    onPress={() => setExpanded(expanded === modulo ? null : modulo)}
                  >
                    <Text style={styles.moduloLabel}>{label}</Text>
                    <Text style={styles.moduloChevron}>{expanded === modulo ? '▲' : '▼'}</Text>
                  </TouchableOpacity>

                  {expanded === modulo && (
                    <View style={styles.moduloAcoes}>
                      {acoes.map((acao) => {
                        const override = getOverride(modulo, acao);
                        return (
                          <View key={acao} style={styles.acaoRow}>
                            <Text style={styles.acaoLabel}>{ACAO_LABELS[acao]}</Text>
                            {override !== undefined && (
                              <Text style={styles.overrideTag}>override</Text>
                            )}
                            <Switch
                              value={override ?? false}
                              onValueChange={(val) =>
                                togglePermissao.mutate({ modulo, acao, permitido: val })
                              }
                              trackColor={{ false: COLORS.dark2, true: COLORS.primary + '66' }}
                              thumbColor={override ? COLORS.primary : COLORS.gray}
                            />
                          </View>
                        );
                      })}
                    </View>
                  )}
                </View>
              ))
            )}
          </View>
        )}
      </PermissaoGuard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  content: { paddingBottom: 40 },
  center: { flex: 1, backgroundColor: COLORS.dark, alignItems: 'center', justifyContent: 'center' },
  header: { padding: SPACING.lg, paddingTop: 56 },
  back: { color: COLORS.primary, fontSize: 15 },
  erroTxt: { color: COLORS.grayLight },
  profileCard: { alignItems: 'center', paddingHorizontal: SPACING.lg, paddingBottom: SPACING.lg, gap: SPACING.sm },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.primary + '33', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 34, fontWeight: '900', color: COLORS.primary },
  nome: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  email: { fontSize: 14, color: COLORS.grayLight },
  badgesRow: { flexDirection: 'row', gap: SPACING.sm, marginTop: 4 },
  estadoBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  estadoTxt: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  depto: { fontSize: 13, color: COLORS.gray },
  ultimoLogin: { fontSize: 11, color: COLORS.gray },
  section: { padding: SPACING.lg, gap: SPACING.md },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.white },
  sectionSub: { fontSize: 13, color: COLORS.grayLight, lineHeight: 19, marginTop: -8 },
  moduloCard: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, overflow: 'hidden' },
  moduloHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.md },
  moduloLabel: { fontSize: 14, fontWeight: '600', color: COLORS.white },
  moduloChevron: { color: COLORS.gray, fontSize: 12 },
  moduloAcoes: { borderTopWidth: 1, borderTopColor: COLORS.dark2, padding: SPACING.sm, gap: 2 },
  acaoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: SPACING.sm },
  acaoLabel: { flex: 1, color: COLORS.grayLight, fontSize: 14 },
  overrideTag: { fontSize: 10, backgroundColor: COLORS.warning + '22', color: COLORS.warning, paddingHorizontal: 6, paddingVertical: 2, borderRadius: RADIUS.full, marginRight: SPACING.sm, fontWeight: '700' },
});
