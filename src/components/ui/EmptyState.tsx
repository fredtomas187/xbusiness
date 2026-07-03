import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SPACING } from '@/constants';
import { Button } from './Button';

interface Props {
  icon?: string;
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon = '📭', title, subtitle, actionLabel, onAction }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.sub}>{subtitle}</Text>}
      {actionLabel && onAction && (
        <Button label={actionLabel} onPress={onAction} style={{ marginTop: SPACING.lg }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.sm },
  icon: { fontSize: 52 },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.white, textAlign: 'center' },
  sub: { fontSize: 13, color: COLORS.grayLight, textAlign: 'center', lineHeight: 20 },
});
