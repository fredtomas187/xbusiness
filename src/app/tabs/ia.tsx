import { useState } from 'react';
import { ScrollView, View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { api } from '@/services/api';
import { COLORS, SPACING, RADIUS } from '@/constants';

interface Mensagem { role: 'user' | 'assistant'; content: string }

export default function IAScreen() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const enviar = async () => {
    const texto = input.trim();
    if (!texto || loading) return;

    const novasMsgs: Mensagem[] = [...mensagens, { role: 'user', content: texto }];
    setMensagens(novasMsgs);
    setInput('');
    setLoading(true);

    try {
      const { data } = await api.post('/ia/chat', { mensagens: novasMsgs });
      setMensagens([...novasMsgs, { role: 'assistant', content: data.resposta }]);
    } catch {
      setMensagens([...novasMsgs, { role: 'assistant', content: 'Erro ao contactar a IA. Tente novamente.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🤖 IA Insights</Text>
        <Text style={styles.subtitle}>Pergunte sobre o seu negócio</Text>
      </View>

      <ScrollView style={styles.chat} contentContainerStyle={{ padding: SPACING.md, gap: SPACING.sm }}>
        {mensagens.length === 0 && (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Olá! Sou o assistente da X Business.{'\n'}Pergunte-me sobre vendas, stock, finanças ou qualquer métrica do seu negócio.</Text>
            {['Qual foi o produto mais vendido este mês?', 'Como está o meu stock?', 'Dá-me dicas para aumentar as vendas.'].map((s) => (
              <TouchableOpacity key={s} style={styles.suggestion} onPress={() => setInput(s)}>
                <Text style={styles.suggestionText}>{s}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {mensagens.map((m, i) => (
          <View key={i} style={[styles.bubble, m.role === 'user' ? styles.bubbleUser : styles.bubbleBot]}>
            <Text style={styles.bubbleText}>{m.content}</Text>
          </View>
        ))}
        {loading && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 8 }} />}
      </ScrollView>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder="Escreva a sua pergunta…"
          placeholderTextColor={COLORS.grayLight}
          multiline
        />
        <TouchableOpacity style={styles.sendBtn} onPress={enviar} disabled={loading}>
          <Text style={styles.sendText}>➤</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { padding: SPACING.lg, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: COLORS.dark3 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: 13, color: COLORS.grayLight, marginTop: 2 },
  chat: { flex: 1 },
  empty: { gap: SPACING.sm },
  emptyText: { color: COLORS.grayLight, fontSize: 14, lineHeight: 22 },
  suggestion: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md },
  suggestionText: { color: COLORS.primary, fontSize: 13 },
  bubble: { maxWidth: '85%', borderRadius: RADIUS.lg, padding: SPACING.md },
  bubbleUser: { backgroundColor: COLORS.primary, alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  bubbleBot: { backgroundColor: COLORS.dark3, alignSelf: 'flex-start', borderBottomLeftRadius: 4 },
  bubbleText: { color: COLORS.white, fontSize: 14, lineHeight: 20 },
  inputRow: { flexDirection: 'row', padding: SPACING.md, gap: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.dark3 },
  input: { flex: 1, backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 10, color: COLORS.white, fontSize: 14, maxHeight: 120 },
  sendBtn: { width: 44, height: 44, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  sendText: { color: COLORS.white, fontSize: 18 },
});
