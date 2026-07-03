import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { C, fmt, calcularIRT } from "../utils/constants";
import { ModalShell, FInput } from "../components/UIComponents";

/* ─── FISCALIDADE AGT ─── */
export function FiscalidadeModal({ visible, onClose }) {
  const [tab, setTab] = useState("irt");
  const [salario, setSalario] = useState("");
  const [valorIva, setValorIva] = useState("");
  const [lucroAnual, setLucroAnual] = useState("");

  const irt = calcularIRT(salario);
  const liquido = (Number(salario) || 0) - irt;
  const ivaCalc = (Number(valorIva) || 0) * 0.14;
  const totalComIva = (Number(valorIva) || 0) + ivaCalc;
  const impIndustrial = (Number(lucroAnual) || 0) * 0.25;

  return (
    <ModalShell visible={visible} title="📊 Fiscalidade (AGT)" onClose={onClose}>
      <View style={s.warningBox}>
        <Text style={s.warningText}>
          ⚠️ Valores estimados para referência. Confirme sempre com a AGT ou um contabilista certificado.
        </Text>
      </View>

      <View style={s.tabRow}>
        {[["irt", "IRT"], ["iva", "IVA"], ["industrial", "Imp. Industrial"]].map(([k, l]) => (
          <TouchableOpacity key={k} onPress={() => setTab(k)}
            style={[s.tabBtn, tab === k && s.tabBtnActive]}>
            <Text style={[s.tabText, { color: tab === k ? C.gold : C.muted }]}>{l}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {tab === "irt" && (<>
        <Text style={s.desc}>Imposto sobre o Rendimento do Trabalho — calculado sobre o salário mensal bruto.</Text>
        <FInput label="Salário Mensal Bruto (Kz)" value={salario} onChange={setSalario} type="number" placeholder="Ex: 250000" />
        {salario ? (
          <View style={s.resultBox}>
            <Row label="Salário Bruto" value={fmt(Number(salario))} />
            <Row label="IRT a reter" value={`-${fmt(irt)}`} valueColor={C.red} />
            <Row label="Salário Líquido" value={fmt(liquido)} isFinal />
          </View>
        ) : null}
      </>)}

      {tab === "iva" && (<>
        <Text style={s.desc}>Imposto sobre o Valor Acrescentado — taxa geral de 14% em Angola.</Text>
        <FInput label="Valor Sem IVA (Kz)" value={valorIva} onChange={setValorIva} type="number" placeholder="Ex: 50000" />
        {valorIva ? (
          <View style={s.resultBox}>
            <Row label="Valor Base" value={fmt(Number(valorIva))} />
            <Row label="IVA (14%)" value={`+${fmt(ivaCalc)}`} />
            <Row label="Total com IVA" value={fmt(totalComIva)} isFinal />
          </View>
        ) : null}
      </>)}

      {tab === "industrial" && (<>
        <Text style={s.desc}>Imposto Industrial — taxa geral aproximada de 25% sobre o lucro tributável anual.</Text>
        <FInput label="Lucro Anual Estimado (Kz)" value={lucroAnual} onChange={setLucroAnual} type="number" placeholder="Ex: 5000000" />
        {lucroAnual ? (
          <View style={s.resultBox}>
            <Row label="Lucro Tributável" value={fmt(Number(lucroAnual))} />
            <Row label="Imposto Industrial (25%)" value={fmt(impIndustrial)} isFinal />
          </View>
        ) : null}
      </>)}
    </ModalShell>
  );
}

function Row({ label, value, valueColor, isFinal }) {
  return (
    <View style={[s.row, isFinal && s.rowFinal]}>
      <Text style={[s.rowLabel, isFinal && { color: C.gold, fontWeight: "800", fontSize: 13 }]}>{label}</Text>
      <Text style={[s.rowVal, isFinal && { color: C.gold, fontWeight: "800", fontSize: 15 }, valueColor && { color: valueColor }]}>
        {value}
      </Text>
    </View>
  );
}

/* ─── GOAL MODAL ─── */
export function GoalModal({ visible, goal, onClose, onSave }) {
  const [nome, setNome] = useState("");
  const [alvo, setAlvo] = useState("");
  const [valor, setValor] = useState("");
  const isNew = !goal;

  const save = () => {
    if (isNew) {
      if (!nome || !alvo) return;
      onSave({ id: Date.now(), nome, alvo: Number(alvo), atual: 0, icon: "🎯" });
    } else {
      if (!valor) return;
      onSave({ ...goal, atual: goal.atual + Number(valor) });
    }
    setNome(""); setAlvo(""); setValor("");
  };

  const handleClose = () => { setNome(""); setAlvo(""); setValor(""); onClose(); };

  return (
    <ModalShell visible={visible} title={isNew ? "Novo Alvo" : `${goal?.icon} ${goal?.nome}`} onClose={handleClose}>
      {isNew && <FInput label="Nome do Alvo" value={nome} onChange={setNome} placeholder="Ex: Viagem a Lisboa" />}
      {!isNew && <Text style={s.goalSub}>Já tem {fmt(goal?.atual || 0)} de {fmt(goal?.alvo || 0)}</Text>}
      <FInput
        label={isNew ? "Valor Alvo (Kz)" : "Quanto adicionar (Kz)"}
        value={isNew ? alvo : valor}
        onChange={isNew ? setAlvo : setValor}
        type="number" placeholder="0"
      />
      <TouchableOpacity onPress={save} style={s.saveBtn}>
        <Text style={s.saveBtnText}>{isNew ? "Criar Alvo" : "Adicionar"}</Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const s = StyleSheet.create({
  warningBox: {
    backgroundColor: C.gold + "15", borderWidth: 1, borderColor: C.gold + "33",
    borderRadius: 12, padding: 12, marginBottom: 16,
  },
  warningText: { color: C.gold, fontSize: 11, lineHeight: 18 },
  tabRow: { flexDirection: "row", gap: 6, marginBottom: 18 },
  tabBtn: { flex: 1, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: "center" },
  tabBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  tabText: { fontSize: 11, fontWeight: "600" },
  desc: { color: C.muted, fontSize: 11, marginBottom: 14, lineHeight: 18 },
  resultBox: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 16, marginTop: 8,
  },
  row: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  rowFinal: { paddingTop: 8, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 0 },
  rowLabel: { color: C.muted, fontSize: 12 },
  rowVal: { color: C.text, fontSize: 12, fontWeight: "600" },
  goalSub: { color: C.muted, fontSize: 12, marginBottom: 14 },
  saveBtn: { backgroundColor: C.gold, borderRadius: 12, padding: 13, alignItems: "center" },
  saveBtnText: { color: C.navy, fontSize: 13, fontWeight: "800" },
});
