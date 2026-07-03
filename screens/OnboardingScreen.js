import React from "react";
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from "react-native";
import { C } from "../utils/constants";

export function OnboardingScreen({ onSelect }) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>X <Text style={{ color: C.gold }}>Business</Text></Text>
          <Text style={styles.subtitle}>O que quer gerir primeiro?</Text>
        </View>
        {[
          { id: "pessoal", icon: "💰", t: "O Meu Dinheiro", s: "Salário, despesas e alvos pessoais" },
          { id: "negocio", icon: "🏢", t: "O Meu Negócio", s: "Vendas, despesas e relatórios" },
        ].map((o) => (
          <TouchableOpacity key={o.id} onPress={() => onSelect(o.id)}
            style={[styles.card, o.id === "negocio" && styles.cardHighlight]}>
            <Text style={{ fontSize: 32 }}>{o.icon}</Text>
            <View>
              <Text style={styles.cardTitle}>{o.t}</Text>
              <Text style={styles.cardSub}>{o.s}</Text>
            </View>
          </TouchableOpacity>
        ))}
        <Text style={styles.hint}>Pode alternar a qualquer momento</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  inner: { flex: 1, justifyContent: "center", padding: 28 },
  header: { alignItems: "center", marginBottom: 36 },
  title: { color: C.text, fontSize: 26, fontWeight: "800", marginBottom: 6 },
  subtitle: { color: C.muted, fontSize: 13 },
  card: {
    backgroundColor: C.navy2, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 18, padding: 20, marginBottom: 14,
    flexDirection: "row", alignItems: "center", gap: 16,
  },
  cardHighlight: {
    backgroundColor: C.navy3, borderColor: C.gold + "55",
  },
  cardTitle: { color: C.text, fontSize: 15, fontWeight: "700", marginBottom: 3 },
  cardSub: { color: C.muted, fontSize: 11 },
  hint: { color: C.border, fontSize: 10, textAlign: "center", marginTop: 16 },
});
