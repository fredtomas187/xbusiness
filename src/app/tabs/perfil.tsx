import { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Alert,
  ScrollView, Modal, TextInput, ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';
import { useAppStore } from '@/store/app.store';
import { authService } from '@/services/auth.service';
import { RoleBadge } from '@/components/ui/RoleBadge';
import { PermissaoGuard } from '@/components/ui/PermissaoGuard';
import { COLORS, SPACING, RADIUS, MOEDA_SIMBOLO } from '@/constants';

export default function PerfilScreen() {
  const { user, logout, eDono, eGerente } = useAuthStore();
  const { isOffline, pendingSyncCount }    = useAppStore();
  const [pinModal,  setPinModal]   = useState(false);
  const [pin,       setPin]        = useState('');
  const [savingPin, setSavingPin]  = useState(false);

  const handleLogout = () =>
    Alert.alert('Terminar sessão', 'Deseja mesmo sair?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sair', style: 'destructive',
        onPress: async () => { await logout(); router.replace('/auth/login'); },
      },
    ]);

  const guardarPIN = async () => {
    if (!/^\d{4}$/.test(pin)) { Alert.alert('Erro', 'O PIN deve ter exactamente 4 dígitos.'); return; }
    setSavingPin(true);
    try {
      await authService.definirPIN(pin);
      setPinModal(false); setPin('');
      Alert.alert('✅', 'PIN de POS definido com sucesso.');
    } catch (e: any) {
      Alert.alert('Erro', e?.response?.data?.error ?? 'Não foi possível guardar o PIN.');
    } finally { setSavingPin(false); }
  };

  if (!user) return null;
  const moeda = MOEDA_SIMBOLO[user.empresa?.moeda ?? 'AOA'];

  type MenuItemProps = { icon: string; label: string; onPress: () => void; danger?: boolean; sub?: string };
  const MenuItem = ({ icon, label, onPress, danger, sub }: MenuItemProps) => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.7}>
      <Text style={styles.menuIcon}>{icon}</Text>
      <View style={{ flex: 1 }}>
        <Text style={[styles.menuLabel, danger && { color: COLORS.danger }]}>{label}</Text>
        {sub && <Text style={styles.menuSub}>{sub}</Text>}
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 48 }}>
      <View style={styles.header}>
        <Text style={styles.title}>Perfil</Text>
      </View>

      {/* Avatar + Info */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarTxt}>{user.nome[0].toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.nome}>{user.nome}</Text>
          <Text style={styles.email}>{user.email}</Text>
          <View style={styles.badgeRow}>
            <RoleBadge role={user.role} size="md" />
          </View>
        </View>
      </View>

      {/* Empresa */}
      <View style={styles.empresaCard}>
        <View style={styles.empresaRow}>
          <Text style={styles.empresaIcon}>🏢</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.empresaNome}>{user.empresa?.nome}</Text>
            <Text style={styles.empresaDetalhe}>{user.empresa?.setor} · {moeda}</Text>
          </View>
        </View>
      </View>

      {/* Offline banner */}
      {isOffline && (
        <View style={styles.offlineBanner}>
          <Text style={styles.offlineTxt}>
            📶 Modo offline · {pendingSyncCount} operação(ões) pendentes
          </Text>
        </View>
      )}

      {/* Conta */}
      <Text style={styles.sectionTitle}>Conta</Text>
      <View style={styles.section}>
        <MenuItem icon="✏️" label="Editar perfil" sub="Nome, telefone, departamento" onPress={() => {}} />
        <MenuItem icon="🔒" label="Alterar senha" onPress={() => router.push('/auth/esqueci-senha' as any)} />
        <MenuItem
          icon="🔢" label="PIN de POS"
          sub="Acesso rápido ao ponto de venda"
          onPress={() => setPinModal(true)}
        />
      </View>

      {/* Equipa — só dono e gerente */}
      <PermissaoGuard roles={['dono', 'gerente']} silencioso>
        <Text style={styles.sectionTitle}>Equipa</Text>
        <View style={styles.section}>
          <MenuItem
            icon="👥" label="Gerir utilizadores"
            sub="Ver perfis, roles e permissões"
            onPress={() => router.push('/tabs/utilizadores' as any)}
          />
          <MenuItem
            icon="🎟" label="Convidar membro"
            sub="Enviar convite por e-mail"
            onPress={() => router.push('/tabs/utilizadores/convidar' as any)}
          />
          <MenuItem
            icon="📋" label="Audit log"
            sub="Histórico de acções do sistema"
            onPress={() => {}}
          />
        </View>
      </PermissaoGuard>

      {/* Configurações — só dono */}
      <PermissaoGuard roles={['dono']} silencioso>
        <Text style={styles.sectionTitle}>Empresa</Text>
        <View style={styles.section}>
          <MenuItem icon="⚙️" label="Configurações da empresa" onPress={() => {}} />
          <MenuItem icon="💱" label="Moeda padrão" sub={moeda} onPress={() => {}} />
          <MenuItem icon="📤" label="Exportar todos os dados" onPress={() => {}} />
        </View>
      </PermissaoGuard>

      {/* Sair */}
      <View style={styles.section}>
        <MenuItem icon="🚪" label="Terminar sessão" onPress={handleLogout} danger />
      </View>

      <Text style={styles.version}>X Business v1.0.0</Text>

      {/* Modal PIN */}
      <Modal visible={pinModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>🔢 Definir PIN de POS</Text>
            <Text style={styles.modalSub}>
              Use este PIN para aceder rapidamente ao ponto de venda sem digitar a senha completa.
            </Text>
            <TextInput
              style={styles.pinInput}
              value={pin}
              onChangeText={(v) => setPin(v.replace(/\D/g,'').slice(0,4))}
              placeholder="4 dígitos"
              placeholderTextColor={COLORS.gray}
              keyboardType="numeric"
              secureTextEntry
              maxLength={4}
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity style={styles.modalCancel} onPress={() => { setPinModal(false); setPin(''); }}>
                <Text style={styles.modalCancelTxt}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalConfirm, savingPin && { opacity: 0.6 }]}
                onPress={guardarPIN}
                disabled={savingPin}
              >
                {savingPin ? <ActivityIndicator color={COLORS.white} size="small" />
                  : <Text style={styles.modalConfirmTxt}>Guardar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.dark },
  header: { padding: SPACING.lg, paddingTop: 56 },
  title: { fontSize: 22, fontWeight: '700', color: COLORS.white },
  profileCard: { flexDirection: 'row', gap: SPACING.md, alignItems: 'center', backgroundColor: COLORS.dark3, marginHorizontal: SPACING.lg, borderRadius: RADIUS.xl, padding: SPACING.lg, marginBottom: SPACING.sm },
  avatar: { width: 62, height: 62, borderRadius: 31, backgroundColor: COLORS.primary + '33', alignItems: 'center', justifyContent: 'center' },
  avatarTxt: { fontSize: 28, fontWeight: '900', color: COLORS.primary },
  nome: { fontSize: 17, fontWeight: '800', color: COLORS.white },
  email: { fontSize: 13, color: COLORS.grayLight, marginTop: 2 },
  badgeRow: { marginTop: 6 },
  empresaCard: { backgroundColor: COLORS.dark3, marginHorizontal: SPACING.lg, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.sm },
  empresaRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  empresaIcon: { fontSize: 28 },
  empresaNome: { fontSize: 15, fontWeight: '700', color: COLORS.white },
  empresaDetalhe: { fontSize: 12, color: COLORS.grayLight, marginTop: 2 },
  offlineBanner: { backgroundColor: COLORS.warning + '22', marginHorizontal: SPACING.lg, borderRadius: RADIUS.md, padding: SPACING.md, marginBottom: SPACING.sm },
  offlineTxt: { color: COLORS.warning, fontSize: 13 },
  sectionTitle: { fontSize: 11, color: COLORS.gray, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8, paddingHorizontal: SPACING.lg, marginTop: SPACING.lg, marginBottom: 4 },
  section: { marginHorizontal: SPACING.lg, backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg, overflow: 'hidden' },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.dark2 },
  menuIcon: { fontSize: 20, marginRight: SPACING.md, width: 28 },
  menuLabel: { color: COLORS.white, fontSize: 15 },
  menuSub: { color: COLORS.gray, fontSize: 12, marginTop: 1 },
  arrow: { color: COLORS.gray, fontSize: 22 },
  version: { textAlign: 'center', color: COLORS.gray, fontSize: 11, marginTop: SPACING.xl },
  modalOverlay: { flex: 1, backgroundColor: '#000A', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: COLORS.dark2, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, padding: SPACING.xl, gap: SPACING.md },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  modalSub: { fontSize: 13, color: COLORS.grayLight, lineHeight: 19 },
  pinInput: { backgroundColor: COLORS.dark3, color: COLORS.white, borderRadius: RADIUS.md, paddingVertical: 14, textAlign: 'center', fontSize: 28, fontWeight: '700', letterSpacing: 12 },
  modalBtns: { flexDirection: 'row', gap: SPACING.sm },
  modalCancel: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.dark3, alignItems: 'center' },
  modalCancelTxt: { color: COLORS.grayLight, fontWeight: '600' },
  modalConfirm: { flex: 1, padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.primary, alignItems: 'center' },
  modalConfirmTxt: { color: COLORS.white, fontWeight: '700' },
});
