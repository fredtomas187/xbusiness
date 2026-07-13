import { COLORS, RADIUS, SPACING } from '@/constants';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, ViewStyle } from 'react-native';

type Variant = 'primary' | 'secondary' | 'danger' | 'ghost';

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

const BG: Record<Variant, string> = {
  primary:   COLORS.glassBackground,
  secondary: COLORS.glassBackground,
  danger:    COLORS.glassBackground,
  ghost:     'transparent',
};
const FG: Record<Variant, string> = {
  primary:   COLORS.primaryDark,
  secondary: COLORS.white,
  danger:    COLORS.white,
  ghost:     COLORS.primary,
};

export function Button({ label, onPress, variant = 'primary', loading, disabled, style, fullWidth }: Props) {
  const isOff = disabled || loading;
  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: BG[variant], borderColor: variant === 'ghost' ? COLORS.primary : COLORS.glassBorder },
        fullWidth && { width: '100%' },
        isOff && styles.off,
        style,
      ]}
      onPress={onPress}
      disabled={isOff}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={FG[variant]} size="small" />
      ) : (
        <Text style={[styles.label, { color: FG[variant] }]}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  btn: { paddingHorizontal: SPACING.lg, paddingVertical: 13, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1.25, minWidth: 80 },
  label: { fontSize: 15, fontWeight: '700' },
  off: { opacity: 0.45 },
});
