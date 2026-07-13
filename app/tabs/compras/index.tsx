import { supabase } from '@/services/supabase';
import { useAuthStore } from '@/store/auth.store';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

// Ecrã de Compras (versão funcional mínima):
// - Usa sessão actual para obter `empresa_id` a partir de profiles
// - Lista produtos activos dessa empresa (placeholder até existirem services RPC completas)
export default function ComprasScreen() {
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [produtos, setProdutos] = useState<any[]>([]);

  const empresa_id = user?.empresa_id;

  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError('');

      try {
        // Se o store ainda não tiver empresa_id, tenta buscar da sessão/pessoa
        let eid = empresa_id;
        if (!eid && user?.id) {
          const { data: perfil } = await supabase
            .from('profiles')
            .select('empresa_id')
            .eq('id', user.id)
            .maybeSingle();
          eid = perfil?.empresa_id;
        }

        if (!eid) throw new Error('Empresa não encontrada na sessão.');

        const { data, error } = await supabase
          .from('produtos')
          .select('id, nome, stock, stock_minimo, preco')
          .eq('empresa_id', eid)
          .eq('ativo', true)
          .order('nome', { ascending: true });

        if (error) throw error;
        if (!cancelled) setProdutos(data ?? []);
      } catch (e: any) {
        if (!cancelled) setError(e?.message ?? 'Erro ao carregar compras.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [empresa_id, user?.id]);

  const resumo = useMemo(() => {
    if (loading) return '';
    if (error) return '';
    return `${produtos.length} produto(s) activo(s)`;
  }, [loading, error, produtos.length]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Compras</Text>
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator color="#0876e4" />
          <Text style={styles.subtitle}>A carregar…</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorTxt}>⚠ {error}</Text>
          <Text style={styles.subtitle}>Tenta novamente.</Text>
        </View>
      ) : (
        <View style={styles.list}>
          <View style={styles.actionsRow}>
            <Text style={styles.subtitle}>{resumo}</Text>

            <View style={styles.actionsRight}>
              <Text style={styles.actionChip}>+ Adicionar</Text>
              <Text style={styles.actionChip}>🧾 Comprar</Text>
            </View>
          </View>

          {produtos.slice(0, 8).map((p) => (
            <View key={p.id} style={styles.row}>
              <Text style={styles.rowName} numberOfLines={1}>
                {p.nome}
              </Text>
              <Text style={styles.rowMeta}>
                Stock: {p.stock ?? 0}
              </Text>
            </View>
          ))}
          {produtos.length > 8 ? (
            <Text style={styles.moreTxt}>+ {produtos.length - 8}…</Text>
          ) : null}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  actionsRight: {
    flexDirection: 'row',
    gap: 10,
  },
  actionChip: {
    backgroundColor: '#1E2A3E',
    color: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
  },
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'flex-start',
    alignItems: 'stretch',
    backgroundColor: '#0A0F1E',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  subtitle: {
    marginTop: 10,
    fontSize: 13,
    color: '#94A3B8',
    textAlign: 'center',
  },
  errorTxt: {
    color: '#FF4757',
    fontWeight: '700',
    textAlign: 'center',
  },
  list: {
    flex: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1E2A3E',
  },
  rowName: {
    flex: 1,
    marginRight: 12,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  rowMeta: {
    color: '#94A3B8',
    fontSize: 12,
  },
  moreTxt: {
    marginTop: 12,
    color: '#94A3B8',
    textAlign: 'center',
    fontSize: 12,
  },
});


