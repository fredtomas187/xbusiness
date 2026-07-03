import React from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { C, fmt, todayISO, daysAgoISO } from "../utils/constants";
import { ModeSwitcher, SyncIndicator, HealthPill } from "../components/UIComponents";

export function DashboardScreen({ transacoes, perfil, onSwitch, goals, onAddGoal, onContributeGoal, onOpenPOS, onOpenOCR, onOpenAI }) {
  const hoje = transacoes.filter(t => t.tipo !== "neutro" && t.data === todayISO());
  const entHoje = hoje.filter(t => t.tipo === "entrada").reduce((a, t) => a + t.valor, 0);
  const saiHoje = hoje.filter(t => t.tipo === "saida").reduce((a, t) => a + t.valor, 0);
  const saldo = transacoes.filter(t => t.tipo !== "neutro").reduce((a, t) => a + (t.tipo === "entrada" ? t.valor : -t.valor), 0);
  const recentes = [...transacoes].sort((a, b) => b.id - a.id).slice(0, 6);

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 140 }}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <ModeSwitcher perfil={perfil} onSwitch={onSwitch} />
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
            <View style={{ alignItems: "flex-end", gap: 4 }}>
              <SyncIndicator />
              <HealthPill transacoes={transacoes} />
            </View>
            <TouchableOpacity onPress={onOpenAI} style={styles.aiBtn}>
              <Text style={{ fontSize: 16 }}>🤖</Text>
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.saldoLabel}>{perfil === "negocio" ? "Saldo do Negócio" : "O Seu Saldo"}</Text>
        <Text style={[styles.saldo, { color: saldo >= 0 ? C.text : C.red }]}>{fmt(saldo)}</Text>
      </View>

      <View style={{ padding: 16 }}>
        {perfil === "negocio" && (
          <TouchableOpacity onPress={onOpenPOS} style={styles.posBtn}>
            <Text style={{ fontSize: 22 }}>🛒</Text>
            <Text style={styles.posBtnText}>Vendas Rápidas (POS)</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={onOpenOCR} style={styles.ocrBtn}>
          <Text style={{ fontSize: 17 }}>📷</Text>
          <Text style={styles.ocrBtnText}>Ler Recibo com IA</Text>
        </TouchableOpacity>

        <View style={styles.statsRow}>
          <View style={styles.statGreen}>
            <Text style={styles.statLabel}>Entrou hoje</Text>
            <Text style={[styles.statVal, { color: C.green }]}>{fmt(entHoje)}</Text>
          </View>
          <View style={styles.statRed}>
            <Text style={styles.statLabel}>Saiu hoje</Text>
            <Text style={[styles.statVal, { color: C.red }]}>{fmt(saiHoje)}</Text>
          </View>
        </View>

        {/* Goals */}
        {perfil === "pessoal" && goals.length > 0 && (
          <View style={{ marginBottom: 14 }}>
            <View style={styles.goalsHeader}>
              <Text style={styles.sectionLabel}>🎯 Alvos</Text>
              <TouchableOpacity onPress={onAddGoal}>
                <Text style={{ color: C.gold, fontSize: 11, fontWeight: "700" }}>+ Novo</Text>
              </TouchableOpacity>
            </View>
            {goals.map(g => {
              const pct = Math.min(100, Math.round((g.atual / g.alvo) * 100));
              return (
                <TouchableOpacity key={g.id} onPress={() => onContributeGoal(g)} style={styles.goalCard}>
                  <View style={styles.goalRow}>
                    <Text style={styles.goalName}>{g.icon} {g.nome}</Text>
                    <Text style={styles.goalPct}>{pct}%</Text>
                  </View>
                  <View style={styles.progressBg}>
                    <View style={[styles.progressFill, { width: `${pct}%` }]} />
                  </View>
                  <Text style={styles.goalSub}>{fmt(g.atual)} de {fmt(g.alvo)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {perfil === "pessoal" && goals.length === 0 && (
          <TouchableOpacity onPress={onAddGoal} style={styles.newGoalBtn}>
            <Text style={{ color: C.gold, fontSize: 12, fontWeight: "600" }}>🎯 Criar primeiro Alvo de Poupança</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionLabel}>Últimos Registos</Text>
        {recentes.length === 0 && (
          <Text style={styles.emptyText}>Ainda sem registos. Toque em + para registar.</Text>
        )}
        {recentes.map(t => (
          <View key={t.id} style={styles.txCard}>
            <Text style={{ fontSize: 19 }}>{t.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.txDesc}>{t.descricao}</Text>
              <Text style={styles.txMeta}>{t.label} · {t.data === todayISO() ? "Hoje" : new Date(t.data).toLocaleDateString("pt-AO", { day: "2-digit", month: "short" })}</Text>
            </View>
            {t.tipo === "neutro"
              ? <Text style={{ color: C.muted, fontSize: 12, fontWeight: "600" }}>↕️ {fmt(t.valor)}</Text>
              : <Text style={[styles.txVal, { color: t.tipo === "entrada" ? C.green : C.red }]}>{t.tipo === "entrada" ? "+" : "-"}{fmt(t.valor)}</Text>
            }
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  header: {
    backgroundColor: C.navy3, padding: 16,
    borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  aiBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: C.gold, alignItems: "center", justifyContent: "center",
  },
  saldoLabel: { color: C.muted, fontSize: 11, marginBottom: 3 },
  saldo: { fontSize: 32, fontWeight: "800" },
  posBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    backgroundColor: C.gold, borderRadius: 16, padding: 16, marginBottom: 10,
  },
  posBtnText: { color: C.navy, fontSize: 15, fontWeight: "800" },
  ocrBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 9,
    backgroundColor: C.navy2, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 14, padding: 13, marginBottom: 14,
  },
  ocrBtnText: { color: C.gold, fontSize: 12.5, fontWeight: "700" },
  statsRow: { flexDirection: "row", gap: 10, marginBottom: 14 },
  statGreen: { flex: 1, backgroundColor: "#0A2A14", borderWidth: 1, borderColor: "#1A4A1A", borderRadius: 14, padding: 14 },
  statRed: { flex: 1, backgroundColor: "#2A0A0A", borderWidth: 1, borderColor: "#4A1A1A", borderRadius: 14, padding: 14 },
  statLabel: { color: C.muted, fontSize: 10, marginBottom: 3 },
  statVal: { fontSize: 16, fontWeight: "800" },
  goalsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 8 },
  sectionLabel: { color: C.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 },
  goalCard: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 12, marginBottom: 8,
  },
  goalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  goalName: { color: C.text, fontSize: 12, fontWeight: "700" },
  goalPct: { color: C.gold, fontSize: 11, fontWeight: "700" },
  progressBg: { backgroundColor: C.navy, borderRadius: 99, height: 5 },
  progressFill: { height: "100%", backgroundColor: C.gold, borderRadius: 99 },
  goalSub: { color: C.muted, fontSize: 9, marginTop: 4 },
  newGoalBtn: {
    borderWidth: 1.5, borderColor: C.gold + "55", borderStyle: "dashed",
    borderRadius: 12, padding: 12, alignItems: "center", marginBottom: 14,
  },
  txCard: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 12, marginBottom: 7,
    flexDirection: "row", alignItems: "center", gap: 11,
  },
  txDesc: { color: C.text, fontSize: 12.5, fontWeight: "600", marginBottom: 2 },
  txMeta: { color: C.muted, fontSize: 10 },
  txVal: { fontSize: 13, fontWeight: "700" },
  emptyText: { color: C.border, fontSize: 11, textAlign: "center", padding: 20 },
});
