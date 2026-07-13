import { KpiCard } from '@/components/charts/KpiCard';
import { MiniBarChart } from '@/components/charts/MiniBarChart';
import { OfflineBanner } from '@/components/layout/OfflineBanner';
import { COLORS, MOEDA_SIMBOLO, RADIUS, SPACING } from '@/constants';
import { useProdutosStockBaixo, useResumoDashboard, useUltimasVendas, useVendasSemana } from '@/hooks/useDashboard';
import { useAuthStore } from '@/store/auth.store';
import { router } from 'expo-router';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

// ─── Módulos disponíveis ──────────────────────────────────────────────────────
const MODULOS = [
  { id: 'vendas',        label: 'Vendas',        emoji: '🛒', cor: '#C9A84C' },
  { id: 'compras',       label: 'Compras',        emoji: '📦', cor: '#00D4AA' },
  { id: 'rh',            label: 'RH',             emoji: '👥', cor: '#A855F7' },
  { id: 'contabilidade', label: 'Contabilidade',  emoji: '📋', cor: '#18d2d269' },
  { id: 'financeiro',    label: 'Financeiro',     emoji: '📊', cor: '#10B981' },
  { id: 'wallet',        label: 'X Wallet',       emoji: '💳', cor: '#3B82F6' },
  { id: 'marketplace',   label: 'Marketplace',    emoji: '🏪', cor: '#EF4444' },
  { id: 'ia',            label: 'IA Insights',    emoji: '🤖', cor: '#8B5CF6' },
] as const;

export default function DashboardScreen() {
  const { user } = useAuthStore();
  const moeda = MOEDA_SIMBOLO[user?.empresa?.moeda ?? 'AOA'];

  const { data: resumo,     isLoading: loadingResumo,  refetch: refetchResumo }  = useResumoDashboard();
  const { data: semana,     isLoading: loadingSemana,  refetch: refetchSemana }  = useVendasSemana();
  const { data: stockBaixo, isLoading: loadingStock }                             = useProdutosStockBaixo();
  const { data: ultimas,    isLoading: loadingUltimas }                           = useUltimasVendas();

  const isLoading = loadingResumo || loadingSemana;

  const refetch = () => {
    refetchResumo();
    refetchSemana();
  };

  // Formatar valor monetário
  const fmt = (v: number) => `${moeda} ${v.toLocaleString('pt-AO', { minimumFractionDigits: 0 })}`;

  // Estado da última venda
  const estadoCor: Record<string, string> = {
    pago:      COLORS.success,
    pendente:  COLORS.warning,
    cancelado: COLORS.danger,
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={isLoading}
          onRefresh={refetch}
          tintColor={COLORS.primary}
          colors={[COLORS.primary]}
        />
      }
    >
      <OfflineBanner />

      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.saudacao}>
            Olá, {user?.nome?.split(' ')[0] ?? 'bem-vindo'} 👋
          </Text>
          <Text style={styles.empresa}>{user?.empresa?.nome ?? ''}</Text>
        </View>
        <TouchableOpacity
          style={styles.perfilBtn}
          onPress={() => router.push('/tabs/perfil')}
        >
          <Text style={styles.perfilInicial}>
            {user?.nome?.[0]?.toUpperCase() ?? '?'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── KPIs ────────────────────────────────────────────────────────────── */}
      {loadingResumo ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={COLORS.primary} />
          <Text style={styles.loadingTxt}>A carregar dados…</Text>
        </View>
      ) : (
        <>
          <View style={styles.kpiRow}>
            <KpiCard
              label="Vendas hoje"
              value={fmt(resumo?.vendas_hoje ?? 0)}
              accentColor={COLORS.primary}
              subValue={resumo?.vendas_hoje === 0 ? 'Sem vendas ainda' : undefined}
            />
            <KpiCard
              label="Este mês"
              value={fmt(resumo?.vendas_mes ?? 0)}
              accentColor={COLORS.accent}
            />
          </View>

          <View style={styles.kpiRow}>
            <KpiCard
              label="Clientes"
              value={String(resumo?.total_clientes ?? 0)}
              accentColor={COLORS.success}
              subValue={resumo?.total_clientes === 0 ? 'Nenhum ainda' : undefined}
            />
            <KpiCard
              label="Stock baixo"
              value={`${resumo?.produtos_stock_baixo ?? 0} itens`}
              accentColor={
                (resumo?.produtos_stock_baixo ?? 0) > 0 ? COLORS.warning : COLORS.success
              }
              trend={
                (resumo?.produtos_stock_baixo ?? 0) > 0 ? 'down' : 'neutral'
              }
              subValue={
                (resumo?.produtos_stock_baixo ?? 0) === 0 ? 'Tudo em ordem' : 'Repor urgente'
              }
            />
          </View>
        </>
      )}

      {/* ── Gráfico de vendas da semana ──────────────────────────────────────── */}
      <View style={styles.card}>
        <Text style={styles.cardTitulo}>Vendas — últimos 7 dias</Text>
        {loadingSemana ? (
          <View style={styles.loadingRow}>
            <ActivityIndicator color={COLORS.primary} size="small" />
          </View>
        ) : (semana ?? []).every((d) => d.value === 0) ? (
          <View style={styles.emptyChart}>
            <Text style={styles.emptyChartTxt}>
              📊 Sem vendas esta semana.{'\n'}Regista a primeira venda no módulo Vendas.
            </Text>
          </View>
        ) : (
          <MiniBarChart
            data={semana ?? []}
            color={COLORS.primary}
            height={100}
          />
        )}
      </View>

      {/* ── Stock crítico ────────────────────────────────────────────────────── */}
      {!loadingStock && (stockBaixo ?? []).length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitulo}>⚠ Stock crítico</Text>
          {(stockBaixo ?? []).map((p) => (
            <View key={p.id} style={styles.stockRow}>
              <View style={styles.stockDot} />
              <Text style={styles.stockNome} numberOfLines={1}>{p.nome}</Text>
              <Text style={styles.stockQtd}>
                {p.stock}/{p.stock_minimo}
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* ── Últimas vendas ───────────────────────────────────────────────────── */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitulo}>Últimas vendas</Text>
          <TouchableOpacity onPress={() => router.push('/tabs/vendas')}>
            <Text style={styles.verTodas}>Ver todas →</Text>
          </TouchableOpacity>
        </View>

        {loadingUltimas ? (
          <ActivityIndicator color={COLORS.primary} size="small" style={{ marginTop: 8 }} />
        ) : (ultimas ?? []).length === 0 ? (
          <Text style={styles.emptyTxt}>
            Nenhuma venda ainda.{'\n'}Toca em "Vendas" para registar a primeira.
          </Text>
        ) : (
          (ultimas ?? []).map((v) => (
            <View key={v.id} style={styles.vendaRow}>
              <View style={styles.vendaInfo}>
                <Text style={styles.vendaNome}>
                  {(v.cliente as any)?.nome ?? 'Cliente Avulso'}
                </Text>
                <Text style={styles.vendaData}>
                  {new Date(v.criado_em).toLocaleDateString('pt-AO', {
                    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
                  })}
                </Text>
              </View>
              <View style={styles.vendaRight}>
                <Text style={styles.vendaTotal}>{fmt(Number(v.total))}</Text>
                <Text style={[styles.vendaEstado, { color: estadoCor[v.estado] ?? COLORS.gray }]}>
                  {v.estado}
                </Text>
              </View>
            </View>
          ))
        )}
      </View>

      {/* ── Módulos ──────────────────────────────────────────────────────────── */}
      <Text style={styles.secaoTitulo}>Módulos</Text>
      <View style={styles.grid}>
        {MODULOS.map((mod) => (
          <TouchableOpacity
            key={mod.id}
            style={styles.modCard}
            onPress={() => router.push(`/tabs/${mod.id}` as any)}
            activeOpacity={0.75}
          >
            <View style={[styles.modIcone, { backgroundColor: mod.cor + '22' }]}>
              <Text style={styles.modEmoji}>{mod.emoji}</Text>
            </View>
            <Text style={styles.modLabel}>{mod.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container:     { flex: 1, backgroundColor: COLORS.dark },
  content:       { paddingBottom: 48 },

  // Header
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 56 },
  saudacao:      { fontSize: 22, fontWeight: '700', color: COLORS.white },
  empresa:       { fontSize: 13, color: COLORS.grayLight, marginTop: 2 },
  perfilBtn:     { width: 42, height: 42, borderRadius: 21, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  perfilInicial: { fontSize: 18, fontWeight: '800', color: COLORS.white },

  // Loading
  loadingRow:    { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: SPACING.lg },
  loadingTxt:    { color: COLORS.grayLight, fontSize: 14 },

  // KPIs
  kpiRow:        { flexDirection: 'row', gap: SPACING.sm, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },

  // Cards
  card:          { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, margin: SPACING.lg, marginTop: 0, marginBottom: SPACING.md, padding: SPACING.md },
  cardHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  cardTitulo:    { fontSize: 14, fontWeight: '700', color: COLORS.white, marginBottom: SPACING.sm },
  verTodas:      { fontSize: 12, color: COLORS.primary, fontWeight: '600' },

  // Gráfico vazio
  emptyChart:    { paddingVertical: SPACING.md, alignItems: 'center' },
  emptyChartTxt: { color: COLORS.grayLight, fontSize: 13, textAlign: 'center', lineHeight: 20 },

  // Stock
  stockRow:      { flexDirection: 'row', alignItems: 'center', paddingVertical: 6, gap: SPACING.sm },
  stockDot:      { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.warning },
  stockNome:     { flex: 1, color: COLORS.white, fontSize: 14 },
  stockQtd:      { color: COLORS.warning, fontSize: 12, fontWeight: '700' },

  // Últimas vendas
  emptyTxt:      { color: COLORS.grayLight, fontSize: 13, lineHeight: 20, paddingVertical: SPACING.sm },
  vendaRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: COLORS.dark2 },
  vendaInfo:     { flex: 1, gap: 2 },
  vendaNome:     { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  vendaData:     { color: COLORS.grayLight, fontSize: 11 },
  vendaRight:    { alignItems: 'flex-end', gap: 2 },
  vendaTotal:    { color: COLORS.primary, fontSize: 15, fontWeight: '700' },
  vendaEstado:   { fontSize: 10, fontWeight: '700', textTransform: 'uppercase' },

  // Módulos
  secaoTitulo:   { fontSize: 14, fontWeight: '700', color: COLORS.white, paddingHorizontal: SPACING.lg, marginBottom: SPACING.sm },
  grid:          { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.lg, gap: SPACING.sm },
  modCard:       { width: '47%', backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, alignItems: 'center', gap: SPACING.sm },
  modIcone:      { width: 52, height: 52, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  modEmoji:      { fontSize: 26 },
  modLabel:      { fontSize: 12, fontWeight: '600', color: COLORS.white, textAlign: 'center' },
});
