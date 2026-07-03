import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { C } from "../utils/constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export function NavBar({ active, setActive, onAdd, perfil }) {
  const insets = useSafeAreaInsets();
  const tabs = [
    { id: "home", icon: "🏠", label: "Início" },
    { id: "historico", icon: "📜", label: "Histórico" },
    ...(perfil === "negocio" ? [{ id: "documentos", icon: "🧾", label: "Faturas" }] : []),
    { id: "relatorios", icon: "📈", label: "Relatórios" },
    { id: "perfil", icon: perfil === "negocio" ? "🏢" : "👤", label: perfil === "negocio" ? "Empresa" : "Perfil" },
  ];
  const centerIndex = Math.floor(tabs.length / 2);

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom || 12 }]}>
      {/* FAB */}
      <TouchableOpacity onPress={onAdd} style={styles.fab}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <View style={styles.tabRow}>
        {tabs.map((t, i) => (
          <React.Fragment key={t.id}>
            {i === centerIndex && <View style={{ flex: 1 }} />}
            <TouchableOpacity onPress={() => setActive(t.id)} style={styles.tab}>
              <Text style={[styles.tabIcon, active === t.id && { fontSize: 20 }]}>{t.icon}</Text>
              <Text style={[styles.tabLabel, { color: active === t.id ? C.gold : C.muted, fontWeight: active === t.id ? "700" : "500" }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          </React.Fragment>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#0A1018",
    borderTopWidth: 1, borderTopColor: C.border,
    position: "relative",
  },
  fab: {
    position: "absolute",
    top: -28,
    alignSelf: "center",
    width: 52, height: 52,
    borderRadius: 26,
    backgroundColor: C.gold,
    alignItems: "center", justifyContent: "center",
    borderWidth: 4, borderColor: C.navy,
    shadowColor: C.gold, shadowOpacity: 0.5,
    shadowRadius: 10, elevation: 8,
    zIndex: 20,
  },
  fabText: { fontSize: 26, color: C.navy, fontWeight: "800", lineHeight: 30 },
  tabRow: { flexDirection: "row", alignItems: "center", paddingTop: 8 },
  tab: { flex: 1, alignItems: "center", gap: 2 },
  tabIcon: { fontSize: 17 },
  tabLabel: { fontSize: 8.5 },
});
