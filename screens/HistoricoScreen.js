import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet } from "react-native";
import { C, fmt, todayISO, daysAgoISO } from "../utils/constants";

export function HistoricoScreen({ transacoes, onEdit }) {
  const [filtro, setFiltro] = useState("todos");
  const [search, setSearch] = useState("");

  const filtered = transacoes
    .filter(t => filtro === "todos" || (filtro === "neutro" ? t.tipo === "neutro" : t.tipo === filtro))
    .filter(t =>
      (t.descricao || "").toLowerCase().includes(search.toLowerCase()) ||
      (t.label || "").toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => b.id - a.id);

  const grouped = filtered.reduce((acc, t) => {
    const key = t.data === todayISO()
      ? "Hoje"
      : t.data === daysAgoISO(1)
      ? "Ontem"
      : new Date(t.data).toLocaleDateString("pt-AO", { day: "2-digit", month: "long" });
    (acc[key] = acc[key] || []).push(t);
    return acc;
  }, {});

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <Text style={styles.title}>Histórico</Text>
        <View style={styles.filterRow}>
          {[["todos", "Todos"], ["entrada", "Entradas"], ["saida", "Saídas"], ["neutro", "Neutros"]].map(([k, l]) => (
            <TouchableOpacity key={k} onPress={() => setFiltro(k)}
              style={[styles.filterBtn, filtro === k && styles.filterBtnActive]}>
              <Text style={[styles.filterText, { color: filtro === k ? C.gold : C.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput
          value={search} onChangeText={setSearch} placeholder="🔍  Pesquisar..."
          placeholderTextColor={C.muted}
          style={styles.searchInput}
        />
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {Object.keys(grouped).length === 0 && (
          <View style={{ alignItems: "center", padding: 40 }}>
            <Text style={{ fontSize: 30 }}>📭</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>Nenhum registo encontrado</Text>
          </View>
        )}
        {Object.entries(grouped).map(([data, items]) => (
          <View key={data} style={{ marginBottom: 16 }}>
            <Text style={styles.dateLabel}>{data}</Text>
            {items.map(t => (
              <View key={t.id} style={styles.txCard}>
                <Text style={{ fontSize: 18 }}>{t.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.txDesc}>{t.descricao}</Text>
                  <Text style={styles.txMeta}>{t.label}{t.viaPagamento ? ` · ${t.viaPagamento}` : ""}</Text>
                </View>
                <View style={{ alignItems: "flex-end", gap: 5 }}>
                  {t.tipo === "neutro"
                    ? <Text style={{ color: C.muted, fontSize: 11, fontWeight: "600" }}>↕️ {fmt(t.valor)}</Text>
                    : <Text style={[styles.txVal, { color: t.tipo === "entrada" ? C.green : C.red }]}>
                        {t.tipo === "entrada" ? "+" : "-"}{fmt(t.valor)}
                      </Text>
                  }
                  <TouchableOpacity onPress={() => onEdit(t)} style={styles.editBtn}>
                    <Text style={{ color: C.gold, fontSize: 9, fontWeight: "700" }}>Editar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  headerBox: { backgroundColor: C.navy, padding: 18, borderBottomWidth: 1, borderBottomColor: C.border },
  title: { color: C.text, fontSize: 17, fontWeight: "800", marginBottom: 12 },
  filterRow: { flexDirection: "row", gap: 5, marginBottom: 10 },
  filterBtn: { flex: 1, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: "center" },
  filterBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  filterText: { fontSize: 10, fontWeight: "600" },
  searchInput: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 10, padding: 9, color: C.text, fontSize: 12.5,
  },
  dateLabel: { color: C.muted, fontSize: 10, fontWeight: "700", letterSpacing: 0.5, marginBottom: 8 },
  txCard: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 12, marginBottom: 7,
    flexDirection: "row", alignItems: "center", gap: 10,
  },
  txDesc: { color: C.text, fontSize: 12.5, fontWeight: "600", marginBottom: 2 },
  txMeta: { color: C.muted, fontSize: 10 },
  txVal: { fontSize: 12, fontWeight: "700" },
  editBtn: {
    backgroundColor: C.navy3, borderRadius: 6,
    paddingHorizontal: 7, paddingVertical: 2,
  },
});
