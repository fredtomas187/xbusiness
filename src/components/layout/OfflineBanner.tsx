import { View, Text, StyleSheet } from 'react-native';
import { useAppStore } from '@/store/app.store';
import { COLORS, SPACING, RADIUS } from '@/constants';

export function OfflineBanner() {
  const { isOffline, pendingSyncCount } = useAppStore();
  if (!isOffline) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.icon}>📶</Text>
      <Text style={styles.text}>
        Offline{pendingSyncCount > 0 ? ` · ${pendingSyncCount} op. por sincronizar` : ''}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warning + '22',
    marginHorizontal: SPACING.md,
    marginTop: SPACING.sm,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    gap: SPACING.sm,
  },
  icon: { fontSize: 14 },
  text: { color: COLORS.warning, fontSize: 12, fontWeight: '600', flex: 1 },
});
