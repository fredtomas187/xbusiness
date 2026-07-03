import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, TextInput, StyleSheet, ScrollView,
} from "react-native";
import { C, VIAS, fmt, todayISO, nowStr } from "../utils/constants";
import { ModalShell, FInput, FSelect } from "../components/UIComponents";

export function POSModal({ visible, onClose, onSave }) {
  const [step, setStep] = useState("carrinho");
  const [cart, setCart] = useState([]);
  const [nome, setNome] = useState("");
  const [preco, setPreco] = useState("");
  const [qtd, setQtd] = useState("1");
  const [clienteNome, setClienteNome] = useState("");
  const [viaPagamento, setViaPagamento] = useState("");
  const [tempoPagamento, setTempoPagamento] = useState("pronto");

  const total = cart.reduce((a, i) => a + i.preco * i.qtd, 0);
  const totalQtd = cart.reduce((a, i) => a + i.qtd, 0);

  const addItem = () => {
    if (!nome || !preco) return;
    setCart(prev => [...prev, { id: Date.now(), nome, preco: Number(preco), qtd: Number(qtd) || 1 }]);
    setNome(""); setPreco(""); setQtd("1");
  };
  const removeItem = (id) => setCart(prev => prev.filter(i => i.id !== id));
  const changeQtd = (id, delta) => setCart(prev => prev.map(i => i.id === id ? { ...i, qtd: Math.max(1, i.qtd + delta) } : i));

  const finalizar = () => {
    const descricao = cart.map(i => `${i.qtd}x ${i.nome}`).join(", ");
    const op = {
      id: Date.now(), tipo: "entrada", subTipo: "venda", icon: "🛒", label: "Venda (POS)",
      valor: total, valorBase: total, ivaValor: 0, taxaValor: 0, ivaRate: "", taxaAdicional: "",
      descricao: descricao || "Venda POS",
      data: todayISO(), dataHora: nowStr(),
      clienteNome, filial: "", tipoMercadoria: descricao, quantidade: totalQtd, precoUnitario: 0,
      viaPagamento, tempoPagamento, prazoDias: "",
      ibanCliente: "", bancoCliente: "", cartaoCliente: "", comprovativo: null,
      itensPOS: cart,
    };
    onSave(op);
    setCart([]); setStep("carrinho"); setClienteNome(""); setViaPagamento(""); setTempoPagamento("pronto");
  };

  const handleClose = () => {
    setCart([]); setStep("carrinho"); setNome(""); setPreco(""); setQtd("1");
    setClienteNome(""); setViaPagamento(""); setTempoPagamento("pronto");
    onClose();
  };

  return (
    <ModalShell visible={visible} title="🛒 Vendas Rápidas (POS)"
      onClose={handleClose}
      onBack={step === "pagamento" ? () => setStep("carrinho") : undefined}>

      {step === "carrinho" && (<>
        {/* Add item row */}
        <View style={s.addBox}>
          <View style={s.addInputRow}>
            <TextInput value={nome} onChangeText={setNome} placeholder="Produto/Serviço"
              placeholderTextColor={C.muted} style={[s.addInput, { flex: 2 }]} />
            <TextInput value={preco} onChangeText={setPreco} placeholder="Preço"
              placeholderTextColor={C.muted} keyboardType="numeric" style={[s.addInput, { flex: 1 }]} />
            <TextInput value={qtd} onChangeText={setQtd} placeholder="Qtd"
              placeholderTextColor={C.muted} keyboardType="numeric" style={[s.addInput, { flex: 0.7 }]} />
          </View>
          <TouchableOpacity onPress={addItem} disabled={!nome || !preco}
            style={[s.addBtn, { borderColor: (nome && preco) ? C.gold + "55" : C.border }]}>
            <Text style={[s.addBtnText, { color: (nome && preco) ? C.gold : C.muted }]}>
              + Adicionar ao Carrinho
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={s.sectionLabel}>🧺 Carrinho {cart.length > 0 && `(${totalQtd} ${totalQtd === 1 ? "item" : "itens"})`}</Text>

        {cart.length === 0 && (
          <Text style={s.emptyText}>Carrinho vazio. Adicione produtos ou serviços acima.</Text>
        )}

        {cart.map(i => (
          <View key={i.id} style={s.cartItem}>
            <View style={{ flex: 1 }}>
              <Text style={s.cartItemNome}>{i.nome}</Text>
              <Text style={s.cartItemPreco}>{fmt(i.preco)} / unid.</Text>
            </View>
            <View style={s.qtdRow}>
              <TouchableOpacity onPress={() => changeQtd(i.id, -1)} style={s.qtdBtn}>
                <Text style={s.qtdBtnText}>−</Text>
              </TouchableOpacity>
              <Text style={s.qtdVal}>{i.qtd}</Text>
              <TouchableOpacity onPress={() => changeQtd(i.id, 1)} style={s.qtdBtn}>
                <Text style={s.qtdBtnText}>+</Text>
              </TouchableOpacity>
            </View>
            <Text style={s.cartItemTotal}>{fmt(i.preco * i.qtd)}</Text>
            <TouchableOpacity onPress={() => removeItem(i.id)}>
              <Text style={{ color: C.red, fontSize: 14 }}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}

        <View style={s.totalBox}>
          <Text style={s.totalLabel}>Total</Text>
          <Text style={s.totalVal}>{fmt(total)}</Text>
        </View>

        <TouchableOpacity onPress={() => cart.length > 0 && setStep("pagamento")} disabled={cart.length === 0}
          style={[s.advanceBtn, { backgroundColor: cart.length > 0 ? C.gold : C.border }]}>
          <Text style={[s.advanceBtnText, { color: cart.length > 0 ? C.navy : C.muted }]}>
            Avançar para Pagamento →
          </Text>
        </TouchableOpacity>
      </>)}

      {step === "pagamento" && (<>
        <View style={s.payHeader}>
          <Text style={s.payHeaderSub}>{totalQtd} {totalQtd === 1 ? "item" : "itens"} no carrinho</Text>
          <Text style={s.payHeaderTotal}>{fmt(total)}</Text>
        </View>
        <FInput label="Nome do Cliente" value={clienteNome} onChange={setClienteNome} placeholder="Opcional" />
        <FSelect label="Via de Pagamento" value={viaPagamento} onChange={setViaPagamento}
          options={VIAS.map(v => ({ value: v, label: v }))} />
        <View style={s.toggleRow}>
          {[["pronto", "A Pronto Pagamento"], ["prazo", "A Prazo"]].map(([k, l]) => (
            <TouchableOpacity key={k} onPress={() => setTempoPagamento(k)}
              style={[s.toggleBtn, tempoPagamento === k && s.toggleBtnActive]}>
              <Text style={[s.toggleText, { color: tempoPagamento === k ? C.gold : C.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={finalizar} style={s.finalizarBtn}>
          <Text style={s.finalizarBtnText}>✓ Finalizar Venda — {fmt(total)}</Text>
        </TouchableOpacity>
      </>)}
    </ModalShell>
  );
}

const s = StyleSheet.create({
  addBox: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 14, marginBottom: 14,
  },
  addInputRow: { flexDirection: "row", gap: 8, marginBottom: 8 },
  addInput: {
    paddingVertical: 9, paddingHorizontal: 11, borderRadius: 9,
    borderWidth: 1.5, borderColor: C.border, backgroundColor: C.navy2,
    color: C.text, fontSize: 12,
  },
  addBtn: {
    width: "100%", paddingVertical: 9, borderRadius: 9,
    borderWidth: 1.5, borderStyle: "dashed", alignItems: "center",
  },
  addBtnText: { fontSize: 11.5, fontWeight: "700" },
  sectionLabel: { color: C.muted, fontSize: 10, fontWeight: "700", letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 },
  emptyText: { color: C.border, fontSize: 12, textAlign: "center", padding: 24 },
  cartItem: {
    backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 10, padding: 12, marginBottom: 6,
    flexDirection: "row", alignItems: "center", gap: 10,
  },
  cartItemNome: { color: C.text, fontSize: 12.5, fontWeight: "600", marginBottom: 2 },
  cartItemPreco: { color: C.muted, fontSize: 10 },
  qtdRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  qtdBtn: {
    width: 22, height: 22, borderRadius: 6,
    borderWidth: 1, borderColor: C.border, backgroundColor: C.navy,
    alignItems: "center", justifyContent: "center",
  },
  qtdBtnText: { color: C.text, fontSize: 13 },
  qtdVal: { color: C.text, fontSize: 12, fontWeight: "700", minWidth: 16, textAlign: "center" },
  cartItemTotal: { color: C.gold, fontSize: 12.5, fontWeight: "700", minWidth: 70, textAlign: "right" },
  totalBox: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.gold + "55",
    borderRadius: 12, padding: 14, marginVertical: 14,
    flexDirection: "row", justifyContent: "space-between",
  },
  totalLabel: { color: C.gold, fontSize: 14, fontWeight: "800" },
  totalVal: { color: C.gold, fontSize: 18, fontWeight: "800" },
  advanceBtn: { borderRadius: 14, padding: 14, alignItems: "center" },
  advanceBtnText: { fontSize: 14, fontWeight: "800" },
  payHeader: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 14, marginBottom: 16,
  },
  payHeaderSub: { color: C.muted, fontSize: 11, marginBottom: 6 },
  payHeaderTotal: { color: C.gold, fontSize: 20, fontWeight: "800" },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  toggleBtn: { flex: 1, padding: 10, borderRadius: 10, borderWidth: 1.5, borderColor: C.border, alignItems: "center" },
  toggleBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  toggleText: { fontSize: 11.5, fontWeight: "600" },
  finalizarBtn: { backgroundColor: C.gold, borderRadius: 14, padding: 15, alignItems: "center" },
  finalizarBtnText: { color: C.navy, fontSize: 15, fontWeight: "800" },
});
