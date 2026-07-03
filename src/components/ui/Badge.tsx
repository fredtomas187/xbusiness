import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS } from '@/constants';

type Color = 'primary' | 'success' | 'warning' | 'danger' | 'gray';

interface Props { label: string; color?: Color }

const MAP: Record<Color, string> = {
  primary: COLORS.primary,
  success: COLORS.success,
  warning: COLORS.warning,
  danger:  COLORS.danger,
  gray:    COLORS.gray,
};

export function Badge({ label, color = 'primary' }: Props) {
  const c = MAP[color];
  return (
    <View style={[styles.badge, { backgroundColor: c + '22' }]}>
      <Text style={[styles.text, { color: c }]}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  text: { fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
});
