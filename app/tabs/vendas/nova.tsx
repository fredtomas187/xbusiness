import { useState, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Alert, TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { useProdutos, useClientes, useCriarVenda } from '@/hooks/useVendas';
import { useAuthStore } from '@/store/auth.store';
import { COLORS, SPACING, RADIUS, MOEDA_SIMBOLO } from '@/constants';
import { ItemVenda, Produto, Venda } from '@/types';

type MetodoPagamento = Venda['metodo_pagamento'];
const METODOS: MetodoPagamento[] = ['dinheiro', 'transferencia', 'multicaixa', 'credito'];

export default function NovaVendaScreen() {
  const { data: produtos } = useProdutos();
  const { data: clientes } = useClientes();
  const criarVenda = useCriarVenda();
  const { user } = useAuthStore();

  const [itens, setItens] = useState<ItemVenda[]>([]);
  const [clienteId, setClienteId] = useState('');
  const [metodo, setMetodo] = useState<MetodoPagamento>('dinheiro');
  const [desconto, setDesconto] = useState('0');

  const moeda = MOEDA_SIMBOLO[user?.empresa?.moeda ?? 'AOA'];
  const subtotal = itens.reduce((s, i) => s + i.subtotal, 0);
  const descontoNum = Number(desconto) || 0;
  const total = Math.max(0, subtotal - descontoNum);

  const adicionarProduto = useCallback((produto: Produto) => {
    setItens((prev) => {
      const existe = prev.find((i) => i.produto_id === produto.id);
      if (existe) {
        return prev.map((i) =>
          i.produto_id === produto.id
            ? { ...i, quantidade: i.quantidade + 1, subtotal: (i.quantidade + 1) * i.preco_unitario }
            : i
        );
      }
      return [...prev, {
        produto_id: produto.id,
        produto,
        quantidade: 1,
        preco_unitario: produto.preco,
        subtotal: produto.preco,
      }];
    });
  }, []);

  const removerItem = (produto_id: string) =>
    setItens((prev) => prev.filter((i) => i.produto_id !== produto_id));

  const confirmar = async () => {
    if (!itens.length) { Alert.alert('Atenção', 'Adicione pelo menos um produto.'); return; }
    if (!user?.empresa_id) { Alert.alert('Erro', 'Empresa não encontrada.'); return; }
    try {
      await criarVenda.mutateAsync({
        cliente_id: clienteId || undefined,
        itens,
        subtotal,
        desconto: descontoNum,
        total,
        metodo_pagamento: metodo,
        empresa_id: user.empresa_id,
        vendedor_id: user.id,
        estado: 'pago',
        notas: undefined,
      });
      Alert.alert('✅ Sucesso', 'Venda registada!', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch {
      Alert.alert('Erro', 'Não foi possível registar a venda.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>← Voltar</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Nova Venda</Text>
        <View style={{ width: 70 }} />
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={{ paddingBottom: 140 }}>
        <Text style={styles.sectionLabel}>PRODUTOS</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {(produtos ?? []).map((p) => (
            <TouchableOpacity key={p.id} style={styles.produtoChip} onPress={() => adicionarProduto(p)}>
              <Text style={styles.produtoNome} numberOfLines={1}>{p.nome}</Text>
              <Text style={styles.produtoPreco}>{moeda} {p.preco.toLocaleString()}</Text>
              <Text style={styles.stockTxt}>Stock: {p.stock}</Text>
            </TouchableOpacity>
          ))}
          {!produtos?.length && <Text style={styles.emptyTxt}>Nenhum produto.</Text>}
        </ScrollView>

        {itens.length > 0 && (
          <>
            <Text style={styles.sectionLabel}>CARRINHO</Text>
            {itens.map((item) => (
              <View key={item.produto_id} style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemNome}>{item.produto?.nome}</Text>
                  <Text style={styles.itemSub}>{item.quantidade}x {moeda} {item.preco_unitario.toLocaleString()}</Text>
                </View>
                <Text style={styles.itemTotal}>{moeda} {item.subtotal.toLocaleString()}</Text>
                <TouchableOpacity onPress={() => removerItem(item.produto_id)} style={styles.removeBtn}>
                  <Text style={styles.removeTxt}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </>
        )}

        <Text style={styles.sectionLabel}>CLIENTE (OPCIONAL)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          <TouchableOpacity
            style={[styles.clienteChip, !clienteId && styles.chipActivo]}
            onPress={() => setClienteId('')}
          >
            <Text style={styles.chipTxt}>Avulso</Text>
          </TouchableOpacity>
          {(clientes ?? []).map((c) => (
            <TouchableOpacity
              key={c.id}
              style={[styles.clienteChip, clienteId === c.id && styles.chipActivo]}
              onPress={() => setClienteId(c.id)}
            >
              <Text style={styles.chipTxt}>{c.nome}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Text style={styles.sectionLabel}>PAGAMENTO</Text>
        <View style={styles.metodosRow}>
          {METODOS.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.metodoBtn, metodo === m && styles.metodoBtnActivo]}
              onPress={() => setMetodo(m)}
            >
              <Text style={[styles.metodoTxt, metodo === m && styles.metodoTxtActivo]}>
                {m.charAt(0).toUpperCase() + m.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionLabel}>DESCONTO ({moeda})</Text>
        <TextInput
          style={styles.input}
          value={desconto}
          onChangeText={(v) => setDesconto(v.replace(/[^0-9.]/g, ''))}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor={COLORS.gray}
        />
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerLabel}>Total a pagar</Text>
          <Text style={styles.footerTotal}>{moeda} {total.toLocaleString()}</Text>
        </View>
        <TouchableOpacity
          style={[styles.confirmBtn, (!itens.length || criarVenda.isPending) && styles.confirmBtnOff]}
          onPress={confirmar}
          disabled={!itens.length || criarVenda.isPending}
        >
          <Text style={styles.confirmTxt}>
            {criarVenda.isPending ? 'A guardar…' : 'Confirmar Venda'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: SPACING.lg, paddingTop: 56, borderBottomWidth: 1, borderBottomColor: COLORS.dark3 },
  back: { color: COLORS.primary, fontSize: 14, width: 70 },
  title: { fontSize: 18, fontWeight: '700', color: COLORS.white },
  scroll: { flex: 1 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.grayLight, textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: SPACING.lg, marginTop: SPACING.lg, marginBottom: SPACING.sm },
  chipRow: { paddingHorizontal: SPACING.lg, gap: SPACING.sm },
  produtoChip: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, padding: SPACING.md, width: 120 },
  produtoNome: { color: COLORS.white, fontSize: 13, fontWeight: '600' },
  produtoPreco: { color: COLORS.primary, fontSize: 12, marginTop: 4 },
  stockTxt: { color: COLORS.gray, fontSize: 11, marginTop: 2 },
  emptyTxt: { color: COLORS.gray, fontSize: 13, padding: SPACING.md },
  itemRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.dark3, marginHorizontal: SPACING.lg, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm },
  itemNome: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  itemSub: { color: COLORS.grayLight, fontSize: 12, marginTop: 2 },
  itemTotal: { color: COLORS.primary, fontWeight: '700', marginRight: SPACING.sm },
  removeBtn: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.danger + '22', alignItems: 'center', justifyContent: 'center' },
  removeTxt: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  clienteChip: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.full, paddingHorizontal: SPACING.md, paddingVertical: 8 },
  chipTxt: { color: COLORS.white, fontSize: 13 },
  chipActivo: { backgroundColor: COLORS.primary },
  metodosRow: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: SPACING.lg, gap: SPACING.sm },
  metodoBtn: { paddingHorizontal: SPACING.md, paddingVertical: 9, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.dark3 },
  metodoBtnActivo: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  metodoTxt: { color: COLORS.grayLight, fontSize: 13 },
  metodoTxtActivo: { color: COLORS.white, fontWeight: '700' },
  input: { marginHorizontal: SPACING.lg, backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingVertical: 12, fontSize: 16 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: COLORS.dark2, padding: SPACING.lg, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.dark3 },
  footerLabel: { fontSize: 12, color: COLORS.grayLight },
  footerTotal: { fontSize: 22, fontWeight: '900', color: COLORS.white },
  confirmBtn: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.lg, paddingVertical: 14 },
  confirmBtnOff: { opacity: 0.4 },
  confirmTxt: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});
