import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, ViewStyle } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants';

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
  primary:   COLORS.primary,
  secondary: COLORS.dark3,
  danger:    COLORS.danger,
  ghost:     'transparent',
};
const FG: Record<Variant, string> = {
  primary:   COLORS.white,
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
        { backgroundColor: BG[variant], borderColor: variant === 'ghost' ? COLORS.primary : 'transparent' },
        fullWidth && { width: '100%' },
        isOff && styles.off,
        style,
      ]}
      onPress={onPress}
      disabled={isOff}
      activeOpacity={0.8}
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
  btn: { paddingHorizontal: SPACING.lg, paddingVertical: 13, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, minWidth: 80 },
  label: { fontSize: 15, fontWeight: '700' },
  off: { opacity: 0.45 },
});
