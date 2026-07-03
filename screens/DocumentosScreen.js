import React, { useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, Modal,
  StyleSheet, Alert,
} from "react-native";
import { C, fmt } from "../utils/constants";

function DocView({ doc, onClose, onPagar }) {
  const simulate = (msg) => Alert.alert("", msg);

  return (
    <Modal visible={!!doc} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.dvOverlay}>
        <View style={styles.dvSheet}>
          <TouchableOpacity onPress={onClose} style={styles.dvClose}>
            <Text style={{ color: "#333", fontSize: 15 }}>✕</Text>
          </TouchableOpacity>

          {/* Empresa */}
          <View style={styles.dvHeader}>
            <View style={styles.dvLogo}>
              <Text style={{ color: "#0D1520", fontSize: 18, fontWeight: "800" }}>
                {(doc?.empresa?.nome || "XB").slice(0, 2).toUpperCase()}
              </Text>
            </View>
            <View>
              <Text style={styles.dvEmpresaNome}>{doc?.empresa?.nome || "A Sua Empresa"}</Text>
              {doc?.empresa?.nif && <Text style={styles.dvEmpresaSub}>NIF: {doc.empresa.nif}</Text>}
              {doc?.empresa?.telefone && <Text style={styles.dvEmpresaSub}>{doc.empresa.telefone}</Text>}
              {doc?.empresa?.localizacao && <Text style={styles.dvEmpresaSub}>📍 {doc.empresa.localizacao}</Text>}
            </View>
          </View>

          {/* Número */}
          <View style={styles.dvNumRow}>
            <View>
              <Text style={styles.dvTipoLabel}>{doc?.tipo?.toUpperCase()}</Text>
              <Text style={styles.dvNumero}>{doc?.numero}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.dvData}>{doc?.dataHora}</Text>
              <View style={[styles.dvBadge, { backgroundColor: doc?.pago ? "#0A2A14" : "#2A1500", borderColor: doc?.pago ? "#1A4A1A" : "#4A2800" }]}>
                <Text style={[styles.dvBadgeText, { color: doc?.pago ? "#2ECC71" : "#E09A4C" }]}>
                  {doc?.pago ? "✓ Pago" : "⏳ Pendente"}
                </Text>
              </View>
            </View>
          </View>

          {doc?.cliente !== "—" && (
            <Text style={styles.dvCliente}>
              Cliente/Funcionário: <Text style={{ color: "#333", fontWeight: "700" }}>{doc?.cliente}</Text>
            </Text>
          )}

          {/* Valores */}
          <View style={styles.dvValores}>
            <View style={styles.dvRow}>
              <Text style={styles.dvRowLabel}>{doc?.descricao}</Text>
              <Text style={styles.dvRowVal}>{fmt(doc?.valorBase || 0)}</Text>
            </View>
            {(doc?.iva || 0) > 0 && (
              <View style={styles.dvRow}>
                <Text style={[styles.dvRowLabel, { fontSize: 11 }]}>IVA</Text>
                <Text style={[styles.dvRowVal, { fontSize: 11 }]}>+{fmt(doc.iva)}</Text>
              </View>
            )}
            {(doc?.taxas || 0) > 0 && (
              <View style={styles.dvRow}>
                <Text style={[styles.dvRowLabel, { fontSize: 11 }]}>Taxas</Text>
                <Text style={[styles.dvRowVal, { fontSize: 11 }]}>+{fmt(doc.taxas)}</Text>
              </View>
            )}
            <View style={[styles.dvRow, styles.dvTotalRow]}>
              <Text style={styles.dvTotalLabel}>Total</Text>
              <Text style={styles.dvTotalVal}>{fmt(doc?.valor || 0)}</Text>
            </View>
          </View>

          {/* Acções */}
          <View style={styles.dvActions}>
            {!doc?.pago && (
              <TouchableOpacity
                onPress={() => { onPagar(doc.id); onClose(); }}
                style={[styles.dvBtn, { backgroundColor: "#0D1520" }]}>
                <Text style={[styles.dvBtnText, { color: "#C9A84C" }]}>✓ Marcar como Pago</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity onPress={() => simulate("📤 A abrir WhatsApp...")}
              style={[styles.dvBtn, { backgroundColor: "#1FA855" }]}>
              <Text style={[styles.dvBtnText, { color: "#fff" }]}>📤 WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => simulate("⬇️ PDF gerado!")}
              style={[styles.dvBtn, { borderWidth: 1.5, borderColor: "#0D1520", backgroundColor: "transparent" }]}>
              <Text style={[styles.dvBtnText, { color: "#0D1520" }]}>⬇️ PDF</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function DocumentosScreen({ documentos, onPagar }) {
  const [viewDoc, setViewDoc] = useState(null);
  const [filtro, setFiltro] = useState("todos");

  const filtered = filtro === "todos"
    ? documentos
    : documentos.filter(d => d.tipo.toLowerCase().includes(filtro));

  const totalFaturado = documentos.reduce((a, d) => a + d.valor, 0);
  const pendentes = documentos.filter(d => !d.pago).length;

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <View style={styles.headerTop}>
          <View style={styles.headerIcon}>
            <Text style={{ fontSize: 16 }}>🧾</Text>
          </View>
          <View>
            <Text style={styles.title}>Documentos & Faturação</Text>
            <Text style={styles.subtitle}>{documentos.length} documentos · {pendentes} pendentes</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          {[
            { l: "Total Faturado", v: fmt(totalFaturado), c: C.gold },
            { l: "Documentos", v: documentos.length, c: C.blue },
            { l: "Pendentes", v: pendentes, c: pendentes > 0 ? C.red : C.green },
          ].map(s => (
            <View key={s.l} style={styles.statBox}>
              <Text style={[styles.statVal, { color: s.c }]}>{s.v}</Text>
              <Text style={styles.statLabel}>{s.l}</Text>
            </View>
          ))}
        </View>

        <View style={styles.filterRow}>
          {[["todos", "Todos"], ["fatura", "Faturas"], ["recibo", "Recibos"]].map(([k, l]) => (
            <TouchableOpacity key={k} onPress={() => setFiltro(k)}
              style={[styles.filterBtn, filtro === k && styles.filterBtnActive]}>
              <Text style={[styles.filterText, { color: filtro === k ? C.gold : C.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 && (
          <View style={{ alignItems: "center", padding: 40 }}>
            <Text style={{ fontSize: 30 }}>📄</Text>
            <Text style={{ color: C.muted, fontSize: 12, textAlign: "center", marginTop: 10 }}>
              Nenhum documento ainda.{"\n"}Os documentos são gerados automaticamente ao registar operações.
            </Text>
          </View>
        )}
        {[...filtered].sort((a, b) => b.id - a.id).map(d => (
          <TouchableOpacity key={d.id} onPress={() => setViewDoc(d)} style={styles.docCard}>
            <View style={styles.docLeft}>
              <Text style={styles.docTipo}>{d.tipo}</Text>
              <Text style={styles.docNumero}>{d.numero}</Text>
              <Text style={styles.docMeta}>{d.cliente} · {d.dataHora}</Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.docValor}>{fmt(d.valor)}</Text>
              <View style={[styles.docBadge, {
                backgroundColor: d.pago ? "#0A2A14" : "#2A1500",
                borderColor: d.pago ? "#1A4A1A" : "#4A2800",
              }]}>
                <Text style={[styles.docBadgeText, { color: d.pago ? C.green : "#E09A4C" }]}>
                  {d.pago ? "✓ Pago" : "⏳ Pendente"}
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <DocView doc={viewDoc} onClose={() => setViewDoc(null)} onPagar={onPagar} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  headerBox: { backgroundColor: C.navy, padding: 16, borderBottomWidth: 1, borderBottomColor: C.border },
  headerTop: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 12 },
  headerIcon: {
    width: 34, height: 34, borderRadius: 10, backgroundColor: C.gold,
    alignItems: "center", justifyContent: "center",
  },
  title: { color: C.text, fontSize: 16, fontWeight: "800" },
  subtitle: { color: C.muted, fontSize: 10 },
  statsRow: { flexDirection: "row", gap: 8, marginBottom: 10 },
  statBox: { flex: 1, backgroundColor: "#0A1018", borderRadius: 10, padding: 8, alignItems: "center" },
  statVal: { fontSize: 14, fontWeight: "800" },
  statLabel: { color: C.muted, fontSize: 9, marginTop: 2 },
  filterRow: { flexDirection: "row", gap: 5 },
  filterBtn: { flex: 1, paddingVertical: 7, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: "center" },
  filterBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  filterText: { fontSize: 10.5, fontWeight: "600" },
  docCard: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 14, marginBottom: 8,
    flexDirection: "row", justifyContent: "space-between",
  },
  docLeft: { flex: 1 },
  docTipo: { color: C.gold, fontSize: 11, fontWeight: "800", marginBottom: 2 },
  docNumero: { color: C.text, fontSize: 13, fontWeight: "700", marginBottom: 3 },
  docMeta: { color: C.muted, fontSize: 10 },
  docValor: { color: C.gold, fontSize: 13, fontWeight: "800", marginBottom: 4 },
  docBadge: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2 },
  docBadgeText: { fontSize: 9, fontWeight: "700" },
  // DocView styles
  dvOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "flex-end" },
  dvSheet: {
    backgroundColor: "#fff", borderTopLeftRadius: 20, borderTopRightRadius: 20,
    padding: 22, maxHeight: "85%",
  },
  dvClose: {
    position: "absolute", top: 18, right: 18,
    backgroundColor: "#F0F0F0", borderRadius: 8,
    width: 30, height: 30, alignItems: "center", justifyContent: "center",
  },
  dvHeader: {
    flexDirection: "row", alignItems: "center", gap: 12,
    marginBottom: 16, paddingBottom: 12, borderBottomWidth: 2, borderBottomColor: "#0D1520",
  },
  dvLogo: {
    width: 50, height: 50, borderRadius: 10, backgroundColor: "#C9A84C",
    alignItems: "center", justifyContent: "center",
  },
  dvEmpresaNome: { color: "#0D1520", fontSize: 15, fontWeight: "800", marginBottom: 2 },
  dvEmpresaSub: { color: "#666", fontSize: 10 },
  dvNumRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  dvTipoLabel: { color: "#8B5E1A", fontSize: 12, fontWeight: "800" },
  dvNumero: { color: "#0D1520", fontSize: 18, fontWeight: "800", marginTop: 2 },
  dvData: { color: "#666", fontSize: 10, marginBottom: 4 },
  dvBadge: { borderWidth: 1, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  dvBadgeText: { fontSize: 10, fontWeight: "700" },
  dvCliente: { color: "#666", fontSize: 12, marginVertical: 12 },
  dvValores: { backgroundColor: "#F9F9F9", borderRadius: 10, padding: 14, marginVertical: 12 },
  dvRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 8 },
  dvRowLabel: { color: "#666", fontSize: 12 },
  dvRowVal: { color: "#333", fontSize: 12, fontWeight: "600" },
  dvTotalRow: { paddingTop: 8, borderTopWidth: 1, borderTopColor: "#DDD", marginBottom: 0 },
  dvTotalLabel: { color: "#0D1520", fontSize: 14, fontWeight: "800" },
  dvTotalVal: { color: "#8B5E1A", fontSize: 16, fontWeight: "800" },
  dvActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 16 },
  dvBtn: { flex: 1, padding: 12, borderRadius: 12, alignItems: "center" },
  dvBtnText: { fontSize: 12, fontWeight: "700" },
});
