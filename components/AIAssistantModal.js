import React, { useState, useRef, useEffect } from "react";
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform,
} from "react-native";
import { C } from "../utils/constants";

export function AIAssistantModal({ visible, transacoes, perfil, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: perfil === "negocio"
        ? "Olá! 👋 Sou o seu assistente de negócio. Pergunte-me sobre as suas vendas, despesas, ou peça conselhos para o seu negócio."
        : "Olá! 👋 Sou o seu assistente financeiro pessoal. Pergunte-me sobre os seus gastos ou peça dicas para poupar.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  if (!visible) return null;

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    const novasMsgs = [...messages, { role: "user", text: userMsg }];
    setMessages(novasMsgs);
    setInput("");
    setLoading(true);

    const resumoTransacoes = transacoes.slice(0, 15).map(t =>
      `${t.data} | ${t.tipo} | ${t.label} | ${t.valor} Kz | ${t.descricao}`
    ).join("\n");

    const systemContext = `Contexto: és um assistente financeiro dentro da app X Business, em Angola. Moeda: Kwanza (Kz). Modo actual do utilizador: ${perfil === "negocio" ? "Negócio" : "Pessoal"}.
Últimos registos financeiros do utilizador:
${resumoTransacoes || "Ainda sem registos."}
Responde sempre em português de Portugal/Angola, de forma curta, directa e prática. Usa Kz como moeda.`;

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6", max_tokens: 600,
          messages: [{ role: "user", content: systemContext + "\n\nPergunta: " + userMsg }],
        }),
      });
      const data = await response.json();
      const textBlock = data?.content?.find(c => c.type === "text");
      const reply = textBlock?.text || "Desculpe, não consegui processar isso agora.";
      setMessages(prev => [...prev, { role: "assistant", text: reply }]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", text: "⚠️ Não foi possível ligar ao assistente. Tente novamente." }]);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView style={s.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={0}>
        {/* Header */}
        <View style={s.header}>
          <TouchableOpacity onPress={onClose}>
            <Text style={{ color: C.muted, fontSize: 22 }}>←</Text>
          </TouchableOpacity>
          <View style={s.headerIcon}>
            <Text style={{ fontSize: 15 }}>🤖</Text>
          </View>
          <View>
            <Text style={s.headerTitle}>Assistente X Business</Text>
            <Text style={s.headerStatus}>● Online</Text>
          </View>
        </View>

        {/* Messages */}
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: 16, gap: 10 }}
          showsVerticalScrollIndicator={false}>
          {messages.map((m, i) => (
            <View key={i} style={{ alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <View style={[
                s.bubble,
                m.role === "user" ? s.bubbleUser : s.bubbleAssistant,
              ]}>
                <Text style={[s.bubbleText, { color: m.role === "user" ? C.navy : C.text }]}>
                  {m.text}
                </Text>
              </View>
            </View>
          ))}
          {loading && (
            <View style={{ alignItems: "flex-start" }}>
              <View style={s.bubbleAssistant}>
                <Text style={[s.bubbleText, { color: C.muted }]}>A pensar...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={s.inputRow}>
          <TextInput
            value={input} onChangeText={setInput}
            onSubmitEditing={send}
            placeholder="Pergunte algo..." placeholderTextColor={C.muted}
            editable={!loading}
            style={s.input}
            returnKeyType="send"
          />
          <TouchableOpacity onPress={send} disabled={loading || !input.trim()}
            style={[s.sendBtn, { opacity: loading || !input.trim() ? 0.6 : 1 }]}>
            <Text style={{ color: C.navy, fontSize: 16, fontWeight: "800" }}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.navy },
  header: {
    flexDirection: "row", alignItems: "center", gap: 10,
    padding: 16, borderBottomWidth: 1, borderBottomColor: C.border,
  },
  headerIcon: {
    width: 32, height: 32, borderRadius: 9, backgroundColor: C.gold,
    alignItems: "center", justifyContent: "center",
  },
  headerTitle: { color: C.text, fontSize: 14, fontWeight: "800" },
  headerStatus: { color: C.green, fontSize: 9 },
  bubble: {
    maxWidth: "82%", borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10,
  },
  bubbleUser: {
    backgroundColor: C.gold,
    borderBottomRightRadius: 4,
  },
  bubbleAssistant: {
    backgroundColor: C.navy2,
    borderWidth: 1, borderColor: C.border,
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 13, lineHeight: 20 },
  inputRow: {
    flexDirection: "row", gap: 8,
    padding: 12, paddingBottom: 18,
    borderTopWidth: 1, borderTopColor: C.border,
  },
  input: {
    flex: 1, paddingVertical: 11, paddingHorizontal: 16,
    borderRadius: 99, borderWidth: 1.5, borderColor: C.border,
    backgroundColor: C.navy2, color: C.text, fontSize: 13,
  },
  sendBtn: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: C.gold, alignItems: "center", justifyContent: "center",
  },
});
