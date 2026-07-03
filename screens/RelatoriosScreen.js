import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { C, fmt, daysAgoISO } from "../utils/constants";

export function RelatoriosScreen({ transacoes, perfil }) {
  const [periodo, setPeriodo] = useState("semana");

  const dias = periodo === "semana" ? 7 : 30;
  const atual = transacoes.filter(t => t.tipo !== "neutro" && t.data >= daysAgoISO(dias - 1));
  const ent = atual.filter(t => t.tipo === "entrada").reduce((a, t) => a + t.valor, 0);
  const sai = atual.filter(t => t.tipo === "saida").reduce((a, t) => a + t.valor, 0);
  const luc = ent - sai;
  const margem = ent > 0 ? Math.round((luc / ent) * 100) : 0;

  const porCat = {};
  atual.filter(t => t.tipo === "saida").forEach(t => {
    porCat[t.label] = (porCat[t.label] || 0) + t.valor;
  });
  const cats = Object.entries(porCat).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCat = cats[0]?.[1] || 1;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <View style={styles.headerBox}>
        <Text style={styles.title}>Relatórios</Text>
        <View style={styles.filterRow}>
          {[["semana", "Semana"], ["mes", "Mês"]].map(([k, l]) => (
            <TouchableOpacity key={k} onPress={() => setPeriodo(k)}
              style={[styles.filterBtn, periodo === k && styles.filterBtnActive]}>
              <Text style={[styles.filterText, { color: periodo === k ? C.gold : C.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <View style={{ padding: 16 }}>
        <View style={styles.statsGrid}>
          <View style={styles.statGreen}>
            <Text style={styles.statLabel}>Entrou</Text>
            <Text style={[styles.statVal, { color: C.green }]}>{fmt(ent)}</Text>
          </View>
          <View style={styles.statRed}>
            <Text style={styles.statLabel}>Saiu</Text>
            <Text style={[styles.statVal, { color: C.red }]}>{fmt(sai)}</Text>
          </View>
          <View style={styles.statNeutral}>
            <Text style={styles.statLabel}>{perfil === "negocio" ? "Lucro" : "Saldo"}</Text>
            <Text style={[styles.statVal, { color: luc >= 0 ? C.gold : C.red }]}>{fmt(luc)}</Text>
          </View>
          {perfil === "negocio" && (
            <View style={styles.statNeutral}>
              <Text style={styles.statLabel}>Margem</Text>
              <Text style={[styles.statVal, { color: C.blue }]}>{margem}%</Text>
            </View>
          )}
        </View>

        <Text style={styles.sectionLabel}>📂 Onde Gastou Mais</Text>

        {cats.length === 0 && (
          <Text style={styles.emptyText}>Sem despesas neste período</Text>
        )}

        {cats.map(([label, valor]) => {
          const pct = Math.round((valor / maxCat) * 100);
          return (
            <View key={label} style={{ marginBottom: 12 }}>
              <View style={styles.catRow}>
                <Text style={styles.catLabel}>{label}</Text>
                <Text style={styles.catVal}>{fmt(valor)}</Text>
              </View>
              <View style={styles.progressBg}>
                <View style={[styles.progressFill, { width: `${pct}%` }]} />
              </View>
            </View>
          );
        })}

        <TouchableOpacity
          onPress={() => Alert.alert("", "📤 Relatório exportado (simulação)")}
          style={styles.exportBtn}>
          <Text style={styles.exportBtnText}>📤 Exportar Relatório</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  headerBox: { backgroundColor: C.navy, padding: 18, borderBottomWidth: 1, borderBottomColor: C.border },
  title: { color: C.text, fontSize: 16, fontWeight: "800", marginBottom: 10 },
  filterRow: { flexDirection: "row", gap: 6 },
  filterBtn: { flex: 1, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: "center" },
  filterBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  filterText: { fontSize: 11, fontWeight: "600" },
  statsGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginBottom: 12 },
  statGreen: { flex: 1, minWidth: "45%", backgroundColor: "#0A2A14", borderWidth: 1, borderColor: "#1A4A1A", borderRadius: 12, padding: 13 },
  statRed: { flex: 1, minWidth: "45%", backgroundColor: "#2A0A0A", borderWidth: 1, borderColor: "#4A1A1A", borderRadius: 12, padding: 13 },
  statNeutral: { flex: 1, minWidth: "45%", backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border, borderRadius: 12, padding: 13 },
  statLabel: { color: C.muted, fontSize: 10, marginBottom: 3 },
  statVal: { fontSize: 15, fontWeight: "800" },
  sectionLabel: { color: C.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", marginBottom: 10 },
  emptyText: { color: C.border, fontSize: 11, textAlign: "center", padding: 16 },
  catRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  catLabel: { color: C.text, fontSize: 12, fontWeight: "600" },
  catVal: { color: C.muted, fontSize: 10 },
  progressBg: { backgroundColor: C.navy2, borderRadius: 99, height: 6, overflow: "hidden" },
  progressFill: { height: "100%", backgroundColor: C.gold, borderRadius: 99 },
  exportBtn: {
    borderWidth: 1.5, borderColor: C.gold + "55", borderRadius: 12,
    padding: 13, alignItems: "center", marginTop: 8,
  },
  exportBtnText: { color: C.gold, fontSize: 12, fontWeight: "700" },
});
