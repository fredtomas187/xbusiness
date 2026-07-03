import React, { useState } from "react";
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { C } from "../utils/constants";
import { FInput, FSelect, Section, Toast } from "../components/UIComponents";
import { storage } from "../utils/storage";

const TIPO_EMPRESA_OPTS = [
  "Venda de Produtos", "Prestação de Serviços", "Produtos & Serviços",
  "Restaurante", "Farmácia", "Distribuidora", "Outro",
].map(o => ({ value: o, label: o }));

export function PerfilScreen({ perfil, empresa, setEmpresa, onSwitch, onOpenFiscal }) {
  const [form, setForm] = useState(empresa);
  const [toast, setToast] = useState(null);
  const set = (k) => (v) => setForm(f => ({ ...f, [k]: v }));

  const save = async () => {
    await storage.set("empresa_v3", JSON.stringify(form));
    setEmpresa(form);
    setToast({ msg: "Guardado com sucesso", type: "success" });
    setTimeout(() => setToast(null), 2500);
  };

  const pickLogo = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permissão necessária", "Precisamos de acesso à galeria para seleccionar o logo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled) set("logo")(result.assets[0].uri);
  };

  if (perfil === "pessoal") {
    return (
      <ScrollView style={styles.container} contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>
        <Text style={styles.title}>O Seu Perfil</Text>
        <View style={{ alignItems: "center", marginBottom: 22 }}>
          <View style={styles.avatarBox}>
            <Text style={{ fontSize: 28 }}>👤</Text>
          </View>
          <Text style={{ color: C.gold, fontSize: 12, fontWeight: "700", marginTop: 10 }}>Modo: Dinheiro Pessoal</Text>
        </View>
        <TouchableOpacity onPress={() => onSwitch("negocio")} style={styles.switchCard}>
          <Text style={{ fontSize: 26 }}>🏢</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.switchTitle}>Tem um negócio?</Text>
            <Text style={styles.switchSub}>Ir para o Modo Negócio →</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 18, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
      <Text style={styles.title}>A Sua Empresa</Text>

      {/* Logo */}
      <View style={styles.logoRow}>
        <TouchableOpacity onPress={pickLogo}>
          {form.logo
            ? <Image source={{ uri: form.logo }} style={styles.logoImg} />
            : <View style={styles.logoPlaceholder}>
                <Text style={styles.logoPlaceholderText}>{(form.nome || "XB").slice(0, 2).toUpperCase()}</Text>
              </View>
          }
          <View style={styles.logoCameraBtn}>
            <Text style={{ fontSize: 11 }}>📷</Text>
          </View>
        </TouchableOpacity>
        <View style={{ gap: 6 }}>
          <TouchableOpacity onPress={pickLogo} style={styles.logoBtn}>
            <Text style={styles.logoBtnText}>Carregar Logo</Text>
          </TouchableOpacity>
          {form.logo && (
            <TouchableOpacity onPress={() => set("logo")("")}>
              <Text style={{ color: C.red, fontSize: 10 }}>✕ Remover</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <Section title="Identificação">
        <FInput label="Nome da Empresa" value={form.nome || ""} onChange={set("nome")} placeholder="Ex: Loja da Maria" />
        <FSelect label="Tipo de Empresa" value={form.tipoEmpresa || ""} onChange={set("tipoEmpresa")} options={TIPO_EMPRESA_OPTS} />
        <FInput label="O que vende / que serviços presta" value={form.actividade || ""} onChange={set("actividade")} placeholder="Ex: Vende alimentação e bebidas" />
      </Section>

      <Section title="Contactos">
        <View style={styles.row2}>
          <View style={{ flex: 1 }}><FInput label="Telefone" value={form.telefone || ""} onChange={set("telefone")} placeholder="+244 9XX XXX XXX" small /></View>
          <View style={{ flex: 1 }}><FInput label="Email" value={form.email || ""} onChange={set("email")} placeholder="Opcional" small /></View>
        </View>
        <FInput label="Website" value={form.website || ""} onChange={set("website")} placeholder="www.empresa.ao" />
        <View style={styles.row2}>
          <View style={{ flex: 1 }}><FInput label="Instagram" value={form.instagram || ""} onChange={set("instagram")} placeholder="@empresa" small /></View>
          <View style={{ flex: 1 }}><FInput label="Facebook" value={form.facebook || ""} onChange={set("facebook")} placeholder="Opcional" small /></View>
        </View>
      </Section>

      <Section title="Localização & Datas">
        <FInput label="Localização / Morada" value={form.localizacao || ""} onChange={set("localizacao")} placeholder="Ex: Talatona, Luanda" />
        <View style={styles.row2}>
          <View style={{ flex: 1 }}><FInput label="Data de Criação" value={form.dataCriacao || ""} onChange={set("dataCriacao")} small /></View>
          <View style={{ flex: 1 }}><FInput label="NIF (opcional)" value={form.nif || ""} onChange={set("nif")} placeholder="Opcional" small /></View>
        </View>
      </Section>

      <Section title="Responsáveis & Equipa">
        <FInput label="Responsável Principal" value={form.responsavel || ""} onChange={set("responsavel")} placeholder="Nome do dono/gerente" />
        <FInput label="Outros Responsáveis" value={form.outrosResp || ""} onChange={set("outrosResp")} placeholder="Opcional" />
        <FInput label="Nº de Funcionários" value={form.numFuncionarios || ""} onChange={set("numFuncionarios")} type="number" placeholder="Opcional" />
      </Section>

      <TouchableOpacity onPress={save} style={styles.saveBtn}>
        <Text style={styles.saveBtnText}>Guardar Alterações</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={onOpenFiscal} style={styles.fiscalBtn}>
        <Text style={styles.fiscalBtnText}>📊 Calculadoras Fiscais (AGT)</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => onSwitch("pessoal")} style={styles.switchOutBtn}>
        <Text style={styles.switchOutBtnText}>← Sair do Modo Negócio</Text>
      </TouchableOpacity>

      {toast && <Toast msg={toast.msg} type={toast.type} />}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  title: { color: C.text, fontSize: 17, fontWeight: "800", marginBottom: 16 },
  avatarBox: {
    width: 70, height: 70, borderRadius: 18,
    backgroundColor: C.gold, alignItems: "center", justifyContent: "center",
  },
  switchCard: {
    backgroundColor: C.navy3, borderWidth: 1.5, borderColor: C.gold + "55",
    borderRadius: 16, padding: 16, flexDirection: "row", alignItems: "center", gap: 14,
  },
  switchTitle: { color: C.gold, fontSize: 13, fontWeight: "700", marginBottom: 2 },
  switchSub: { color: C.muted, fontSize: 11 },
  logoRow: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 18 },
  logoImg: { width: 64, height: 64, borderRadius: 14, borderWidth: 2, borderColor: C.gold },
  logoPlaceholder: {
    width: 64, height: 64, borderRadius: 14,
    backgroundColor: C.gold, alignItems: "center", justifyContent: "center",
  },
  logoPlaceholderText: { color: "#fff", fontSize: 22, fontWeight: "800" },
  logoCameraBtn: {
    position: "absolute", bottom: -4, right: -4,
    width: 22, height: 22, borderRadius: 11,
    backgroundColor: C.gold, alignItems: "center", justifyContent: "center",
    borderWidth: 2, borderColor: C.navy,
  },
  logoBtn: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.gold,
    borderRadius: 9, paddingHorizontal: 12, paddingVertical: 7,
  },
  logoBtnText: { color: C.gold, fontSize: 11, fontWeight: "600" },
  row2: { flexDirection: "row", gap: 8 },
  saveBtn: {
    backgroundColor: C.gold, borderRadius: 14,
    padding: 14, alignItems: "center", marginBottom: 14,
  },
  saveBtnText: { color: C.navy, fontSize: 14, fontWeight: "800" },
  fiscalBtn: {
    borderWidth: 1.5, borderColor: C.gold + "55", borderRadius: 14,
    padding: 14, alignItems: "center", marginBottom: 14,
  },
  fiscalBtnText: { color: C.gold, fontSize: 13, fontWeight: "700" },
  switchOutBtn: {
    borderWidth: 1.5, borderColor: C.red + "55", borderRadius: 14,
    padding: 13, alignItems: "center", marginBottom: 14,
  },
  switchOutBtnText: { color: C.red, fontSize: 12, fontWeight: "700" },
});
