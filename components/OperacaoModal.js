import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from "react-native";
import { C, VIAS, BANCOS, NEUTROS, fmt, todayISO, nowStr } from "../utils/constants";
import { ModalShell, FInput, FSelect, Section } from "../components/UIComponents";

const ENTRADA_CATS_PESSOAL = [
  { id: "salario", icon: "💼", label: "Salário" },
  { id: "bonus", icon: "🎁", label: "Bónus/Prémio" },
  { id: "recebi", icon: "🤝", label: "Recebi de Alguém" },
  { id: "outro", icon: "📋", label: "Outro" },
];
const ENTRADA_CATS_NEGOCIO = [
  { id: "venda", icon: "🛒", label: "Venda" },
  { id: "servico", icon: "🧰", label: "Serviço" },
  { id: "outro", icon: "📋", label: "Outro" },
];
const SAIDA_CATS_PESSOAL = [
  { id: "alimentacao", icon: "🍽️", label: "Alimentação" },
  { id: "transporte", icon: "🚐", label: "Transporte" },
  { id: "casa", icon: "🏠", label: "Casa/Renda" },
  { id: "saude", icon: "🏥", label: "Saúde" },
  { id: "educacao", icon: "📚", label: "Educação" },
  { id: "lazer", icon: "🎉", label: "Lazer" },
  { id: "compras", icon: "🛍️", label: "Compras" },
  { id: "outro", icon: "📋", label: "Outro" },
];
const SAIDA_CATS_NEGOCIO = [
  { id: "compra", icon: "🛍️", label: "Compra/Stock" },
  { id: "salario", icon: "💼", label: "Salário" },
  { id: "despesa", icon: "💸", label: "Despesa Geral" },
  { id: "outro", icon: "📋", label: "Outro" },
];

export function OperacaoModal({ visible, perfil, goals, empresa, docCount, editando, onClose, onSave }) {
  const isEdit = !!editando;
  const init = editando || {};

  const [tipo, setTipo] = useState(init.tipo || "");
  const [subTipo, setSubTipo] = useState(init.subTipo || "");
  const [valor, setValor] = useState(String(init.valor || ""));
  const [descricao, setDescricao] = useState(init.descricao || "");
  const [clienteNome, setClienteNome] = useState(init.clienteNome || "");
  const [filial, setFilial] = useState(init.filial || "");
  const [tipoMercadoria, setTipoMercadoria] = useState(init.tipoMercadoria || "");
  const [quantidade, setQuantidade] = useState(String(init.quantidade || ""));
  const [precoUnitario, setPrecoUnitario] = useState(String(init.precoUnitario || ""));
  const [filialDestino, setFilialDestino] = useState(init.filialDestino || "");
  const [nomeProduto, setNomeProduto] = useState(init.nomeProduto || "");
  const [fornecedorNome, setFornecedorNome] = useState(init.fornecedorNome || "");
  const [fornecedorLocal, setFornecedorLocal] = useState(init.fornecedorLocal || "");
  const [nomeFuncionario, setNomeFuncionario] = useState(init.nomeFuncionario || "");
  const [areaActuacao, setAreaActuacao] = useState(init.areaActuacao || "");
  const [filialGerente, setFilialGerente] = useState(init.filialGerente || "");
  const [localizacao, setLocalizacao] = useState(init.localizacao || "");
  const [alvoId, setAlvoId] = useState(String(init.alvoId || ""));
  const [viaPagamento, setViaPagamento] = useState(init.viaPagamento || "");
  const [tempoPagamento, setTempoPagamento] = useState(init.tempoPagamento || "pronto");
  const [prazoDias, setPrazoDias] = useState(String(init.prazoDias || ""));
  const [ivaRate, setIvaRate] = useState(init.ivaRate || "");
  const [taxaAdicional, setTaxaAdicional] = useState(String(init.taxaAdicional || ""));
  const [ibanCliente, setIbanCliente] = useState(init.ibanCliente || "");
  const [bancoCliente, setBancoCliente] = useState(init.bancoCliente || "");
  const [tipoNeutro, setTipoNeutro] = useState(init.tipoNeutro || "");

  const valNum = Number(quantidade || 1) * Number(precoUnitario || valor || 0) || Number(valor || 0);
  const ivaValor = ivaRate ? Math.round(valNum * Number(ivaRate) / 100) : 0;
  const taxaValor = taxaAdicional ? Math.round(valNum * Number(taxaAdicional) / 100) : 0;
  const totalFinal = valNum + ivaValor + taxaValor;

  const reset = () => {
    setTipo(""); setSubTipo(""); setValor(""); setDescricao("");
    setClienteNome(""); setFilial(""); setTipoMercadoria(""); setQuantidade(""); setPrecoUnitario("");
    setNomeFuncionario(""); setAreaActuacao(""); setFilialGerente(""); setLocalizacao("");
    setAlvoId(""); setViaPagamento(""); setTempoPagamento("pronto"); setPrazoDias("");
    setIvaRate(""); setTaxaAdicional(""); setIbanCliente(""); setBancoCliente(""); setTipoNeutro("");
  };

  const handleClose = () => { reset(); onClose(); };

  const handleSave = () => {
    const valorBase = valNum || Number(valor || 0);
    if (!valorBase && tipo !== "neutro") return;
    let icon = "💰", label = descricao || "Operação";
    if (tipo === "entrada") { icon = subTipo === "servico" ? "🧰" : "🛒"; label = subTipo === "servico" ? "Serviço" : "Venda"; }
    if (tipo === "saida") {
      if (subTipo === "salario") { icon = "💼"; label = "Salário"; }
      else if (subTipo === "compra") { icon = "🛍️"; label = "Compra/Stock"; }
      else if (subTipo === "alvo") { icon = "🎯"; label = goals.find(g => g.id === Number(alvoId))?.nome || "Poupança"; }
      else { icon = "💸"; label = "Despesa"; }
    }
    if (tipo === "neutro") { const n = NEUTROS.find(x => x.id === tipoNeutro); icon = n?.icon || "↕️"; label = n?.label || "Operação Neutra"; }

    const op = {
      id: editando?.id || Date.now(), tipo, subTipo, icon, label,
      valor: totalFinal || Number(valor || 0), valorBase,
      ivaValor, taxaValor, ivaRate, taxaAdicional,
      descricao: descricao || label,
      data: editando?.data || todayISO(), dataHora: editando?.dataHora || nowStr(),
      clienteNome, filial, tipoMercadoria,
      quantidade: Number(quantidade || 0), precoUnitario: Number(precoUnitario || 0),
      filialDestino, nomeProduto, fornecedorNome, fornecedorLocal,
      nomeFuncionario, areaActuacao, filialGerente, localizacao,
      alvoId: alvoId ? Number(alvoId) : null,
      viaPagamento, tempoPagamento, prazoDias,
      ibanCliente, bancoCliente, comprovativo: null,
      tipoNeutro,
    };
    onSave(op);
    reset();
  };

  // Step 1 — Choose type
  if (!tipo) return (
    <ModalShell visible={visible} title={isEdit ? "Editar Operação" : "Nova Operação"} onClose={handleClose}>
      <Text style={s.stepTitle}>O que aconteceu?</Text>
      <Text style={s.stepSub}>{perfil === "pessoal" ? "No seu dinheiro pessoal" : "No seu negócio"}</Text>
      <View style={s.typeGrid}>
        <TouchableOpacity onPress={() => { setTipo("entrada"); setSubTipo(""); }} style={[s.typeCard, { borderColor: C.green }]}>
          <Text style={{ fontSize: 32 }}>💰</Text>
          <Text style={[s.typeLabel, { color: C.green }]}>Entrou Dinheiro</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setTipo("saida"); setSubTipo(""); }} style={[s.typeCard, { borderColor: C.red }]}>
          <Text style={{ fontSize: 32 }}>💸</Text>
          <Text style={[s.typeLabel, { color: C.red }]}>Saiu Dinheiro</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => { setTipo("neutro"); setSubTipo("neutro"); }} style={s.neutroCard}>
        <Text style={{ fontSize: 22 }}>↕️</Text>
        <View>
          <Text style={s.neutroTitle}>Operação Neutra</Text>
          <Text style={s.neutroSub}>Depósito, levantamento — não afecta o lucro</Text>
        </View>
      </TouchableOpacity>
    </ModalShell>
  );

  // Step 2 — Choose category
  if ((tipo === "entrada" || tipo === "saida") && !subTipo) {
    let cats = tipo === "entrada"
      ? (perfil === "pessoal" ? ENTRADA_CATS_PESSOAL : ENTRADA_CATS_NEGOCIO)
      : (perfil === "pessoal"
        ? [...SAIDA_CATS_PESSOAL, ...(goals.length > 0 ? [{ id: "alvo", icon: "🎯", label: "Poupança p/ Alvo" }] : [])]
        : SAIDA_CATS_NEGOCIO);

    return (
      <ModalShell visible={visible} title="Qual a categoria?" onClose={handleClose} onBack={() => setTipo("")}>
        <View style={s.catGrid}>
          {cats.map(c => (
            <TouchableOpacity key={c.id} onPress={() => setSubTipo(c.id)} style={s.catCard}>
              <Text style={{ fontSize: 24 }}>{c.icon}</Text>
              <Text style={s.catLabel}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </ModalShell>
    );
  }

  // Step 3 — Details
  const isSimpleOutcome = ["despesa", "outro", "alimentacao", "transporte", "casa", "saude", "educacao", "lazer", "compras"].includes(subTipo);
  const isSimpleIncome = ["salario", "bonus", "recebi", "outro"].includes(subTipo) && tipo === "entrada";
  const canSave = tipo === "neutro" || valor || precoUnitario || valNum;

  return (
    <ModalShell visible={visible} title={isEdit ? "Editar Operação" : "Detalhes"}
      onClose={handleClose}
      onBack={() => { if (tipo === "neutro") { setTipo(""); } else { setSubTipo(""); } }}>

      {tipo === "neutro" && (
        <Section title="Tipo de Operação">
          <View style={s.neutroGrid}>
            {NEUTROS.map(n => (
              <TouchableOpacity key={n.id} onPress={() => setTipoNeutro(n.id)}
                style={[s.neutroTypeCard, tipoNeutro === n.id && s.neutroTypeCardActive]}>
                <Text style={{ fontSize: 20 }}>{n.icon}</Text>
                <Text style={[s.neutroTypeLabel, { color: tipoNeutro === n.id ? C.gold : C.text }]}>{n.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <FInput label="Valor (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />
          <FInput label="Descrição (opcional)" value={descricao} onChange={setDescricao} placeholder="Ex: Depósito no BFA" />
          <FSelect label="Via" value={viaPagamento} onChange={setViaPagamento} options={VIAS.map(v => ({ value: v, label: v }))} />
        </Section>
      )}

      {tipo === "entrada" && (subTipo === "venda" || subTipo === "servico") && (<>
        <Section title="Cliente & Filial">
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Nome do Cliente" value={clienteNome} onChange={setClienteNome} placeholder="Opcional" small /></View>
            <View style={{ flex: 1 }}><FInput label="Filial" value={filial} onChange={setFilial} placeholder="Opcional" small /></View>
          </View>
        </Section>
        <Section title={subTipo === "venda" ? "Mercadoria" : "Serviço"}>
          <FInput label={subTipo === "venda" ? "Tipo de Mercadoria" : "Descrição do Serviço"} value={tipoMercadoria} onChange={setTipoMercadoria} placeholder="Opcional" />
          {subTipo === "venda" && (
            <View style={s.row2}>
              <View style={{ flex: 1 }}><FInput label="Quantidade" value={quantidade} onChange={setQuantidade} type="number" placeholder="1" small /></View>
              <View style={{ flex: 1 }}><FInput label="Preço Unitário (Kz)" value={precoUnitario} onChange={setPrecoUnitario} type="number" placeholder="0" small /></View>
            </View>
          )}
          {subTipo === "servico" && <FInput label="Valor do Serviço (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />}
          <FInput label="Descrição Adicional" value={descricao} onChange={setDescricao} placeholder="Opcional" />
        </Section>
      </>)}

      {tipo === "saida" && subTipo === "compra" && (<>
        <Section title="Produto & Filial">
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Nome do Produto" value={nomeProduto} onChange={setNomeProduto} placeholder="Opcional" small /></View>
            <View style={{ flex: 1 }}><FInput label="Filial Destinatária" value={filialDestino} onChange={setFilialDestino} placeholder="Opcional" small /></View>
          </View>
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Quantidade" value={quantidade} onChange={setQuantidade} type="number" placeholder="1" small /></View>
            <View style={{ flex: 1 }}><FInput label="Preço Unitário (Kz)" value={precoUnitario} onChange={setPrecoUnitario} type="number" placeholder="0" small /></View>
          </View>
          <FInput label="Descrição" value={descricao} onChange={setDescricao} placeholder="Opcional" />
        </Section>
        <Section title="Fornecedor">
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Nome" value={fornecedorNome} onChange={setFornecedorNome} placeholder="Opcional" small /></View>
            <View style={{ flex: 1 }}><FInput label="Local" value={fornecedorLocal} onChange={setFornecedorLocal} placeholder="Opcional" small /></View>
          </View>
        </Section>
      </>)}

      {tipo === "saida" && subTipo === "salario" && (<>
        <Section title="Informações do Funcionário">
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Nome" value={nomeFuncionario} onChange={setNomeFuncionario} placeholder="Opcional" small /></View>
            <View style={{ flex: 1 }}><FInput label="Área de Actuação" value={areaActuacao} onChange={setAreaActuacao} placeholder="Opcional" small /></View>
          </View>
          <View style={s.row2}>
            <View style={{ flex: 1 }}><FInput label="Filial / Gerente" value={filialGerente} onChange={setFilialGerente} placeholder="Opcional" small /></View>
            <View style={{ flex: 1 }}><FInput label="Localização" value={localizacao} onChange={setLocalizacao} placeholder="Opcional" small /></View>
          </View>
        </Section>
        <FInput label="Valor do Salário (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />
        <FInput label="Descrição" value={descricao} onChange={setDescricao} placeholder="Opcional" />
      </>)}

      {isSimpleOutcome && (
        <Section title="Detalhes">
          <FInput label="Valor (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />
          <FInput label="Descrição" value={descricao} onChange={setDescricao} placeholder="Opcional" />
          <FInput label="Filial / Local" value={filial} onChange={setFilial} placeholder="Opcional" />
        </Section>
      )}

      {tipo === "saida" && subTipo === "alvo" && (
        <Section title="Poupança para Alvo">
          <FSelect label="Selecionar Alvo" value={alvoId} onChange={setAlvoId}
            options={goals.map(g => ({ value: String(g.id), label: `${g.icon} ${g.nome}` }))} />
          <FInput label="Valor a Poupar (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />
          <FInput label="Descrição" value={descricao} onChange={setDescricao} placeholder="Opcional" />
        </Section>
      )}

      {isSimpleIncome && (
        <Section title="Detalhes">
          <FInput label="Valor (Kz)" value={valor} onChange={setValor} type="number" placeholder="0" />
          <FInput label="Descrição" value={descricao} onChange={setDescricao} placeholder="Opcional" />
        </Section>
      )}

      {tipo !== "neutro" && subTipo !== "alvo" && (
        <Section title="Pagamento (opcional)">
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
          {tempoPagamento === "prazo" && <FInput label="Prazo (dias)" value={prazoDias} onChange={setPrazoDias} type="number" placeholder="Ex: 30" small />}
          <View style={s.row2}>
            <View style={{ flex: 1 }}>
              <FSelect label="IVA (%)" value={ivaRate} onChange={setIvaRate}
                options={[{ value: "0", label: "0%" }, { value: "5", label: "5%" }, { value: "14", label: "14% (Padrão)" }, { value: "20", label: "20%" }]} />
            </View>
            <View style={{ flex: 1 }}>
              <FInput label="Taxa Adicional (%)" value={taxaAdicional} onChange={setTaxaAdicional} type="number" placeholder="0" small />
            </View>
          </View>
        </Section>
      )}

      {tipo !== "neutro" && (
        <Section title="Dados Bancários (opcional)">
          <View style={s.row2}>
            <View style={{ flex: 1 }}>
              <FSelect label="Banco" value={bancoCliente} onChange={setBancoCliente}
                options={BANCOS.map(b => ({ value: b, label: b }))} />
            </View>
            <View style={{ flex: 1 }}>
              <FInput label="IBAN" value={ibanCliente} onChange={setIbanCliente} placeholder="AO06..." small />
            </View>
          </View>
        </Section>
      )}

      {tipo !== "neutro" && subTipo !== "alvo" && (
        <View style={s.totalBox}>
          <View style={s.totalRow}><Text style={s.totalLabel}>Valor Base</Text><Text style={s.totalVal}>{fmt(valNum || Number(valor || 0))}</Text></View>
          {ivaValor > 0 && <View style={s.totalRow}><Text style={s.totalLabel}>IVA ({ivaRate}%)</Text><Text style={s.totalVal}>+{fmt(ivaValor)}</Text></View>}
          {taxaValor > 0 && <View style={s.totalRow}><Text style={s.totalLabel}>Taxa adicional</Text><Text style={s.totalVal}>+{fmt(taxaValor)}</Text></View>}
          <View style={[s.totalRow, s.totalFinalRow]}>
            <Text style={s.totalFinalLabel}>Total</Text>
            <Text style={s.totalFinalVal}>{fmt(totalFinal || Number(valor || 0))}</Text>
          </View>
        </View>
      )}

      <TouchableOpacity onPress={handleSave} disabled={!canSave}
        style={[s.saveBtn, { backgroundColor: canSave ? C.gold : C.border }]}>
        <Text style={[s.saveBtnText, { color: canSave ? C.navy : C.muted }]}>
          {isEdit ? "Guardar Alterações" : "Registar Operação"}
        </Text>
      </TouchableOpacity>
    </ModalShell>
  );
}

const s = StyleSheet.create({
  stepTitle: { color: C.text, fontSize: 17, fontWeight: "800", textAlign: "center", marginBottom: 6 },
  stepSub: { color: C.muted, fontSize: 11, textAlign: "center", marginBottom: 20 },
  typeGrid: { flexDirection: "row", gap: 10, marginBottom: 10 },
  typeCard: {
    flex: 1, backgroundColor: C.navy2, borderWidth: 2, borderRadius: 18,
    padding: 22, alignItems: "center", gap: 10,
  },
  typeLabel: { fontSize: 13, fontWeight: "800" },
  neutroCard: {
    width: "100%", backgroundColor: C.navy2, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 16, padding: 14, flexDirection: "row", alignItems: "center", gap: 12,
  },
  neutroTitle: { color: C.text, fontSize: 13, fontWeight: "700", marginBottom: 2 },
  neutroSub: { color: C.muted, fontSize: 11 },
  catGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  catCard: {
    width: "30%", backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 14, padding: 16, alignItems: "center", gap: 6,
  },
  catLabel: { color: C.text, fontSize: 10, fontWeight: "600", textAlign: "center" },
  neutroGrid: { flexDirection: "row", gap: 8, marginBottom: 12 },
  neutroTypeCard: {
    flex: 1, backgroundColor: C.navy2, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 12, alignItems: "center", gap: 6,
  },
  neutroTypeCardActive: { backgroundColor: C.navy3, borderColor: C.gold },
  neutroTypeLabel: { fontSize: 10, fontWeight: "600", textAlign: "center" },
  row2: { flexDirection: "row", gap: 8 },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 12 },
  toggleBtn: {
    flex: 1, padding: 9, borderRadius: 10,
    borderWidth: 1.5, borderColor: C.border, alignItems: "center",
  },
  toggleBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  toggleText: { fontSize: 11, fontWeight: "600" },
  totalBox: {
    backgroundColor: C.navy3, borderWidth: 1, borderColor: C.border,
    borderRadius: 12, padding: 14, marginBottom: 14,
  },
  totalRow: { flexDirection: "row", justifyContent: "space-between", marginBottom: 4 },
  totalLabel: { color: C.muted, fontSize: 12 },
  totalVal: { color: C.text, fontSize: 12, fontWeight: "600" },
  totalFinalRow: { paddingTop: 8, borderTopWidth: 1, borderTopColor: C.border, marginBottom: 0 },
  totalFinalLabel: { color: C.gold, fontSize: 13, fontWeight: "800" },
  totalFinalVal: { color: C.gold, fontSize: 15, fontWeight: "800" },
  saveBtn: { borderRadius: 14, padding: 14, alignItems: "center" },
  saveBtnText: { fontSize: 14, fontWeight: "800" },
});
