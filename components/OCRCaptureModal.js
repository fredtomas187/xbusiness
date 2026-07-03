import React, { useState } from "react";
import {
  View, Text, TouchableOpacity, Image, StyleSheet, Alert,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system";
import { C, todayISO, nowStr } from "../utils/constants";
import { ModalShell, FInput } from "../components/UIComponents";

export function OCRCaptureModal({ visible, onClose, onSave }) {
  const [image, setImage] = useState(null);
  const [imageB64, setImageB64] = useState(null);
  const [status, setStatus] = useState("upload"); // upload | analisando | resultado | erro
  const [extraido, setExtraido] = useState(null);

  const pickImage = async (fromCamera = false) => {
    let result;
    if (fromCamera) {
      const { status: camStatus } = await ImagePicker.requestCameraPermissionsAsync();
      if (camStatus !== "granted") { Alert.alert("Permissão necessária", "Precisamos de acesso à câmera."); return; }
      result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    } else {
      const { status: libStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (libStatus !== "granted") { Alert.alert("Permissão necessária", "Precisamos de acesso à galeria."); return; }
      result = await ImagePicker.launchImageLibraryAsync({ quality: 0.8 });
    }
    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImage(uri);
      const b64 = await FileSystem.readAsStringAsync(uri, { encoding: FileSystem.EncodingType.Base64 });
      setImageB64(b64);
    }
  };

  const analisar = async () => {
    if (!imageB64) return;
    setStatus("analisando");
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6", max_tokens: 400,
          messages: [{
            role: "user",
            content: [
              { type: "image", source: { type: "base64", media_type: "image/jpeg", data: imageB64 } },
              { type: "text", text: "Esta imagem é um recibo, factura ou comprovativo de pagamento angolano. Extrai a informação e responde APENAS com um objecto JSON válido, sem markdown, sem texto antes ou depois, no formato exacto: {\"valor\": numero, \"descricao\": \"string curta\", \"categoria\": \"string\", \"tipo\": \"entrada\" ou \"saida\"}. Se não conseguires ler algum campo, usa valores razoáveis. O valor deve ser apenas o número final em Kwanzas, sem texto." }
            ],
          }],
        }),
      });
      const data = await response.json();
      const textBlock = data?.content?.find(c => c.type === "text");
      let raw = textBlock?.text || "{}";
      raw = raw.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(raw);
      setExtraido(parsed);
      setStatus("resultado");
    } catch {
      setStatus("erro");
    }
  };

  const confirmar = () => {
    if (!extraido) return;
    const op = {
      id: Date.now(), tipo: extraido.tipo === "entrada" ? "entrada" : "saida",
      subTipo: "outro", icon: "📷", label: extraido.categoria || "Recibo",
      valor: Number(extraido.valor) || 0, valorBase: Number(extraido.valor) || 0,
      ivaValor: 0, taxaValor: 0, descricao: extraido.descricao || "Lido por IA",
      data: todayISO(), dataHora: nowStr(), comprovativo: "recibo-ia.jpg",
    };
    onSave(op);
    setImage(null); setImageB64(null); setStatus("upload"); setExtraido(null);
  };

  const handleClose = () => {
    setImage(null); setImageB64(null); setStatus("upload"); setExtraido(null);
    onClose();
  };

  return (
    <ModalShell visible={visible} title="📷 Leitura de Recibo (IA)" onClose={handleClose}>

      {status === "upload" && (<>
        <Text style={s.desc}>
          Tire uma foto ou carregue a imagem de um recibo, factura ou comprovativo. A IA vai extrair o valor e a descrição automaticamente.
        </Text>

        {image ? (
          <Image source={{ uri: image }} style={s.preview} resizeMode="contain" />
        ) : (
          <View style={s.uploadArea}>
            <Text style={{ fontSize: 36 }}>📷</Text>
            <Text style={{ color: C.muted, fontSize: 12, marginTop: 8 }}>Seleccione uma imagem</Text>
          </View>
        )}

        <View style={s.pickBtns}>
          <TouchableOpacity onPress={() => pickImage(true)} style={s.pickBtn}>
            <Text style={s.pickBtnText}>📷 Câmera</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => pickImage(false)} style={s.pickBtn}>
            <Text style={s.pickBtnText}>🖼️ Galeria</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={analisar} disabled={!imageB64}
          style={[s.analyzeBtn, { backgroundColor: imageB64 ? C.gold : C.border }]}>
          <Text style={[s.analyzeBtnText, { color: imageB64 ? C.navy : C.muted }]}>
            🤖 Analisar com IA
          </Text>
        </TouchableOpacity>
      </>)}

      {status === "analisando" && (
        <View style={s.center}>
          <Text style={{ fontSize: 36, marginBottom: 14 }}>🤖</Text>
          <Text style={s.centerTitle}>A analisar o recibo...</Text>
          <Text style={s.centerSub}>Isto pode demorar alguns segundos</Text>
        </View>
      )}

      {status === "resultado" && extraido && (<>
        <View style={s.successBanner}>
          <Text style={s.successText}>✓ Dados extraídos — confirme antes de guardar</Text>
        </View>
        <FInput label="Valor (Kz)" value={String(extraido.valor || "")}
          onChange={v => setExtraido(p => ({ ...p, valor: v }))} type="number" />
        <FInput label="Descrição" value={extraido.descricao || ""}
          onChange={v => setExtraido(p => ({ ...p, descricao: v }))} />
        <FInput label="Categoria" value={extraido.categoria || ""}
          onChange={v => setExtraido(p => ({ ...p, categoria: v }))} />
        <View style={s.toggleRow}>
          {[["entrada", "Entrada"], ["saida", "Saída"]].map(([k, l]) => (
            <TouchableOpacity key={k} onPress={() => setExtraido(p => ({ ...p, tipo: k }))}
              style={[s.toggleBtn, extraido.tipo === k && s.toggleBtnActive]}>
              <Text style={[s.toggleText, { color: extraido.tipo === k ? C.gold : C.muted }]}>{l}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity onPress={confirmar} style={s.confirmBtn}>
          <Text style={s.confirmBtnText}>✓ Guardar Registo</Text>
        </TouchableOpacity>
      </>)}

      {status === "erro" && (
        <View style={s.center}>
          <Text style={{ fontSize: 32, marginBottom: 10 }}>⚠️</Text>
          <Text style={s.errText}>Não foi possível analisar a imagem. Tente novamente com uma foto mais nítida.</Text>
          <TouchableOpacity onPress={() => setStatus("upload")} style={s.retryBtn}>
            <Text style={s.retryBtnText}>Tentar Novamente</Text>
          </TouchableOpacity>
        </View>
      )}
    </ModalShell>
  );
}

const s = StyleSheet.create({
  desc: { color: C.muted, fontSize: 12, marginBottom: 16, lineHeight: 20 },
  preview: { width: "100%", height: 240, borderRadius: 12, marginBottom: 14, backgroundColor: "#000" },
  uploadArea: {
    backgroundColor: C.navy2, borderWidth: 2, borderColor: C.border, borderStyle: "dashed",
    borderRadius: 16, padding: 40, alignItems: "center", marginBottom: 14,
  },
  pickBtns: { flexDirection: "row", gap: 8, marginBottom: 14 },
  pickBtn: {
    flex: 1, backgroundColor: C.navy2, borderWidth: 1.5, borderColor: C.border,
    borderRadius: 12, padding: 12, alignItems: "center",
  },
  pickBtnText: { color: C.gold, fontSize: 12, fontWeight: "600" },
  analyzeBtn: { borderRadius: 14, padding: 14, alignItems: "center" },
  analyzeBtnText: { fontSize: 14, fontWeight: "800" },
  center: { alignItems: "center", padding: 30 },
  centerTitle: { color: C.text, fontSize: 14, fontWeight: "700", marginBottom: 4 },
  centerSub: { color: C.muted, fontSize: 11 },
  successBanner: {
    backgroundColor: "#0A2A14", borderWidth: 1, borderColor: "#1A4A1A",
    borderRadius: 12, padding: 12, marginBottom: 16,
  },
  successText: { color: C.green, fontSize: 12, fontWeight: "600" },
  toggleRow: { flexDirection: "row", gap: 8, marginBottom: 18 },
  toggleBtn: { flex: 1, padding: 10, borderRadius: 10, borderWidth: 1.5, borderColor: C.border, alignItems: "center" },
  toggleBtnActive: { borderColor: C.gold, backgroundColor: C.navy3 },
  toggleText: { fontSize: 12, fontWeight: "600" },
  confirmBtn: { backgroundColor: C.gold, borderRadius: 14, padding: 14, alignItems: "center" },
  confirmBtnText: { color: C.navy, fontSize: 14, fontWeight: "800" },
  errText: { color: C.red, fontSize: 13, textAlign: "center", marginBottom: 16 },
  retryBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: C.gold },
  retryBtnText: { color: C.gold, fontSize: 12, fontWeight: "700" },
});
