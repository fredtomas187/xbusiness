import React, { useState, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, Modal,
  ScrollView, StyleSheet, KeyboardAvoidingView, Platform,
} from "react-native";
import { Picker } from "@react-native-picker/picker";
import { C, daysAgoISO } from "../utils/constants";

/* ─── TOAST ─── */
export function Toast({ msg, type }) {
  if (!msg) return null;
  return (
    <View style={[styles.toast, { backgroundColor: type === "success" ? "#1A3A2A" : "#3A1A1A", borderColor: type === "success" ? C.green : C.red }]}>
      <Text style={[styles.toastText, { color: type === "success" ? C.green : C.red }]}>
        {type === "success" ? "✓ " : "✕ "}{msg}
      </Text>
    </View>
  );
}

/* ─── SYNC INDICATOR ─── */
export function SyncIndicator() {
  const [ok, setOk] = useState(false);
  useEffect(() => { const t = setTimeout(() => setOk(true), 1400); return () => clearTimeout(t); }, []);
  return (
    <View style={[styles.syncBadge, { backgroundColor: ok ? "#0A2A14" : "#2A1F00", borderColor: ok ? "#1A4A1A" : "#4A3A00" }]}>
      <View style={[styles.syncDot, { backgroundColor: ok ? C.green : C.gold }]} />
      <Text style={[styles.syncText, { color: ok ? C.green : C.gold }]}>{ok ? "Sincronizado" : "A sincronizar..."}</Text>
    </View>
  );
}

/* ─── HEALTH PILL ─── */
export function HealthPill({ transacoes }) {
  const last7 = transacoes.filter(t => t.tipo !== "neutro" && t.data >= daysAgoISO(7));
  const ent = last7.filter(t => t.tipo === "entrada").reduce((a, t) => a + t.valor, 0);
  const sai = last7.filter(t => t.tipo === "saida").reduce((a, t) => a + t.valor, 0);
  if (!ent && !sai) return null;
  let label = "Saudável", color = C.green, icon = "😊";
  if (ent - sai < 0) { label = "Em Risco"; color = C.red; icon = "⚠️"; }
  else if (sai > ent * 0.85) { label = "Atenção"; color = C.gold; icon = "🤔"; }
  return (
    <View style={[styles.healthBadge, { backgroundColor: color + "18", borderColor: color + "44" }]}>
      <Text style={{ fontSize: 11 }}>{icon}</Text>
      <Text style={[styles.healthText, { color }]}>{label}</Text>
    </View>
  );
}

/* ─── MODE SWITCHER ─── */
export function ModeSwitcher({ perfil, onSwitch }) {
  return (
    <View style={styles.modeSwitcher}>
      {[["pessoal", "💰 Pessoal"], ["negocio", "🏢 Negócio"]].map(([id, label]) => (
        <TouchableOpacity key={id} onPress={() => onSwitch(id)}
          style={[styles.modeBtn, perfil === id && styles.modeBtnActive]}>
          <Text style={[styles.modeBtnText, { color: perfil === id ? C.navy : C.muted }]}>{label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

/* ─── FINPUT ─── */
export function FInput({ label, value, onChange, placeholder, type = "text", small }) {
  const isNumeric = type === "number";
  return (
    <View style={{ marginBottom: small ? 10 : 13 }}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        value={String(value || "")}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        keyboardType={isNumeric ? "numeric" : "default"}
        style={[styles.input, small && { paddingVertical: 9, fontSize: 12 }]}
      />
    </View>
  );
}

/* ─── FSELECT ─── */
export function FSelect({ label, value, onChange, options, small }) {
  return (
    <View style={{ marginBottom: small ? 10 : 13 }}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <View style={[styles.pickerWrap, small && { paddingVertical: 2 }]}>
        <Picker
          selectedValue={value}
          onValueChange={onChange}
          style={styles.picker}
          dropdownIconColor={C.muted}
        >
          <Picker.Item label="Opcional..." value="" color={C.muted} />
          {options.map(o => (
            <Picker.Item key={o.value || o} label={o.label || o} value={o.value || o} color={C.text} />
          ))}
        </Picker>
      </View>
    </View>
  );
}

/* ─── SECTION ─── */
export function Section({ title, children }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
      </View>
      {children}
    </View>
  );
}

/* ─── MODAL SHELL ─── */
export function ModalShell({ visible, title, children, onClose, onBack }) {
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalOverlay}>
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
              {onBack && (
                <TouchableOpacity onPress={onBack}>
                  <Text style={{ color: C.muted, fontSize: 22 }}>←</Text>
                </TouchableOpacity>
              )}
              <Text style={styles.modalTitle}>{title}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={{ color: C.text, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            {children}
            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute", bottom: 110, alignSelf: "center",
    borderWidth: 1, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 10,
    zIndex: 99,
  },
  toastText: { fontSize: 13, fontWeight: "700" },
  syncBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderWidth: 1, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 3,
  },
  syncDot: { width: 5, height: 5, borderRadius: 99 },
  syncText: { fontSize: 9, fontWeight: "700" },
  healthBadge: {
    flexDirection: "row", alignItems: "center", gap: 5,
    borderWidth: 1, borderRadius: 99, paddingHorizontal: 9, paddingVertical: 4,
  },
  healthText: { fontSize: 9, fontWeight: "700" },
  modeSwitcher: {
    flexDirection: "row", backgroundColor: "#0A1018",
    borderWidth: 1, borderColor: C.border, borderRadius: 99, padding: 3, gap: 3,
  },
  modeBtn: { flex: 1, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 99 },
  modeBtnActive: { backgroundColor: C.gold },
  modeBtnText: { fontSize: 10.5, fontWeight: "700", textAlign: "center" },
  inputLabel: {
    fontSize: 10, fontWeight: "700", color: C.gold,
    letterSpacing: 1, marginBottom: 4, textTransform: "uppercase",
  },
  input: {
    width: "100%", paddingVertical: 11, paddingHorizontal: 13,
    borderRadius: 10, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.navy2, color: C.text, fontSize: 13,
  },
  pickerWrap: {
    borderRadius: 10, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.navy2, overflow: "hidden",
  },
  picker: { color: C.text, height: 50 },
  sectionHeader: { borderBottomWidth: 1, borderBottomColor: C.border, paddingBottom: 6, marginBottom: 10 },
  sectionTitle: {
    color: C.gold, fontSize: 10, fontWeight: "700",
    letterSpacing: 1, textTransform: "uppercase",
  },
  modalOverlay: {
    flex: 1, backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: C.navy, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 20, maxHeight: "88%",
  },
  modalHeader: {
    flexDirection: "row", justifyContent: "space-between",
    alignItems: "center", marginBottom: 16,
  },
  modalTitle: { color: C.text, fontSize: 16, fontWeight: "800" },
  closeBtn: {
    backgroundColor: C.navy3, borderRadius: 8,
    width: 30, height: 30, alignItems: "center", justifyContent: "center",
  },
});
