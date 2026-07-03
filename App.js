import React, { useState, useEffect } from "react";
import { View, StyleSheet, StatusBar, SafeAreaView, Modal } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { C, todayISO, nowStr, gerarDocumento } from "./utils/constants";
import { storage } from "./utils/storage";

import { OnboardingScreen } from "./screens/OnboardingScreen";
import { DashboardScreen } from "./screens/DashboardScreen";
import { HistoricoScreen } from "./screens/HistoricoScreen";
import { DocumentosScreen } from "./screens/DocumentosScreen";
import { RelatoriosScreen } from "./screens/RelatoriosScreen";
import { PerfilScreen } from "./screens/PerfilScreen";

import { NavBar } from "./components/NavBar";
import { Toast } from "./components/UIComponents";
import { OperacaoModal } from "./components/OperacaoModal";
import { POSModal } from "./components/POSModal";
import { AIAssistantModal } from "./components/AIAssistantModal";
import { OCRCaptureModal } from "./components/OCRCaptureModal";
import { FiscalidadeModal, GoalModal } from "./components/Modals";

export default function App() {
  const [perfil, setPerfil] = useState(null);
  const [active, setActive] = useState("home");
  const [transPessoal, setTransPessoal] = useState([]);
  const [transNegocio, setTransNegocio] = useState([]);
  const [goals, setGoals] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [empresa, setEmpresa] = useState({ nome: "", nif: "", telefone: "", localizacao: "", logo: "" });
  const [showOp, setShowOp] = useState(false);
  const [editingOp, setEditingOp] = useState(null);
  const [showPOS, setShowPOS] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [showOCR, setShowOCR] = useState(false);
  const [showFiscal, setShowFiscal] = useState(false);
  const [goalModal, setGoalModal] = useState(null); // null | "new" | goalObj
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const p = await storage.get("perfil"); if (p?.value) setPerfil(p.value);
        const e = await storage.get("empresa_v3"); if (e?.value) setEmpresa(JSON.parse(e.value));
        const tp = await storage.get("tx_pessoal_v3"); if (tp?.value) setTransPessoal(JSON.parse(tp.value));
        const tn = await storage.get("tx_negocio_v3"); if (tn?.value) setTransNegocio(JSON.parse(tn.value));
        const g = await storage.get("alvos_v3"); if (g?.value) setGoals(JSON.parse(g.value));
        const d = await storage.get("documentos_v3"); if (d?.value) setDocumentos(JSON.parse(d.value));
      } catch { }
      setLoaded(true);
    })();
  }, []);

  const persist = (key, val) => storage.set(key, JSON.stringify(val));

  const switchPerfil = async (p) => {
    setPerfil(p);
    setActive("home");
    await storage.set("perfil", p);
  };

  const transAtivas = perfil === "pessoal" ? transPessoal : transNegocio;
  const setTransAtivas = perfil === "pessoal" ? setTransPessoal : setTransNegocio;
  const txKey = perfil === "pessoal" ? "tx_pessoal_v3" : "tx_negocio_v3";
  const docCount = documentos.length;

  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  };

  const handleSaveOp = async (op) => {
    let novas;
    if (editingOp) {
      novas = transAtivas.map(t => t.id === op.id ? op : t);
    } else {
      novas = [op, ...transAtivas];
    }
    setTransAtivas(novas);
    persist(txKey, novas);

    if (op.subTipo === "alvo" && op.alvoId && !editingOp) {
      const novosGoals = goals.map(g => g.id === op.alvoId ? { ...g, atual: g.atual + op.valor } : g);
      setGoals(novosGoals);
      persist("alvos_v3", novosGoals);
    }

    if (perfil === "negocio" && op.tipo !== "neutro" && !editingOp) {
      const doc = gerarDocumento(op, empresa, docCount);
      const novosDocs = [doc, ...documentos];
      setDocumentos(novosDocs);
      persist("documentos_v3", novosDocs);
    }

    setShowOp(false);
    setEditingOp(null);
    showToast(editingOp ? "Operação editada!" : "Registado com sucesso!");
  };

  const handlePagarDoc = async (docId) => {
    const novos = documentos.map(d => {
      if (d.id !== docId) return d;
      const numero = `RC ${new Date().getFullYear()}/${String(docCount + 1).padStart(3, "0")}`;
      return { ...d, pago: true, tipo: "Recibo", numero };
    });
    setDocumentos(novos);
    persist("documentos_v3", novos);
    showToast("Fatura marcada como paga → Recibo gerado!");
  };

  const saveGoal = async (g) => {
    const exists = goals.some(x => x.id === g.id);
    const novos = exists ? goals.map(x => x.id === g.id ? g : x) : [...goals, g];
    setGoals(novos);
    persist("alvos_v3", novos);
    setGoalModal(null);
    showToast(exists ? "Alvo actualizado!" : "Alvo criado!");
  };

  if (!loaded) return null;

  // AI Assistant takes full screen
  if (showAI) {
    return (
      <SafeAreaProvider>
        <StatusBar barStyle="light-content" backgroundColor={C.navy2} />
        <AIAssistantModal
          visible={showAI}
          transacoes={transAtivas}
          perfil={perfil}
          onClose={() => setShowAI(false)}
        />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor={C.navy2} />
      <SafeAreaView style={styles.container}>
        {!perfil ? (
          <OnboardingScreen onSelect={switchPerfil} />
        ) : (
          <View style={{ flex: 1 }}>
            {/* Screens */}
            {active === "home" && (
              <DashboardScreen
                transacoes={transAtivas}
                perfil={perfil}
                onSwitch={switchPerfil}
                goals={goals}
                onAddGoal={() => setGoalModal("new")}
                onContributeGoal={g => setGoalModal(g)}
                onOpenPOS={() => setShowPOS(true)}
                onOpenOCR={() => setShowOCR(true)}
                onOpenAI={() => setShowAI(true)}
              />
            )}
            {active === "historico" && (
              <HistoricoScreen
                transacoes={transAtivas}
                onEdit={op => { setEditingOp(op); setShowOp(true); }}
              />
            )}
            {active === "documentos" && (
              <DocumentosScreen documentos={documentos} onPagar={handlePagarDoc} />
            )}
            {active === "relatorios" && (
              <RelatoriosScreen transacoes={transAtivas} perfil={perfil} />
            )}
            {active === "perfil" && (
              <PerfilScreen
                perfil={perfil}
                empresa={empresa}
                setEmpresa={setEmpresa}
                onSwitch={switchPerfil}
                onOpenFiscal={() => setShowFiscal(true)}
              />
            )}

            {/* NavBar */}
            <NavBar
              active={active}
              setActive={setActive}
              onAdd={() => { setEditingOp(null); setShowOp(true); }}
              perfil={perfil}
            />

            {/* Modals */}
            <OperacaoModal
              visible={showOp}
              perfil={perfil}
              goals={goals}
              empresa={empresa}
              docCount={docCount}
              editando={editingOp}
              onClose={() => { setShowOp(false); setEditingOp(null); }}
              onSave={handleSaveOp}
            />

            <POSModal
              visible={showPOS}
              onClose={() => setShowPOS(false)}
              onSave={op => { handleSaveOp(op); setShowPOS(false); }}
            />

            <OCRCaptureModal
              visible={showOCR}
              onClose={() => setShowOCR(false)}
              onSave={op => {
                handleSaveOp(op);
                setShowOCR(false);
                showToast("Recibo lido e registado!");
              }}
            />

            <FiscalidadeModal
              visible={showFiscal}
              onClose={() => setShowFiscal(false)}
            />

            <GoalModal
              visible={!!goalModal}
              goal={goalModal === "new" ? null : goalModal}
              onClose={() => setGoalModal(null)}
              onSave={saveGoal}
            />

            {toast && <Toast msg={toast.msg} type={toast.type} />}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: C.navy,
  },
});
