import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { COLORS, SPACING } from '@/constants';

interface Props {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightLabel?: string;
  onRight?: () => void;
}

export function ScreenHeader({ title, subtitle, showBack, rightLabel, onRight }: Props) {
  return (
    <View style={styles.header}>
      {showBack ? (
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backTxt}>‹</Text>
        </TouchableOpacity>
      ) : <View style={styles.side} />}

      <View style={styles.center}>
        <Text style={styles.title}>{title}</Text>
        {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>

      {rightLabel && onRight ? (
        <TouchableOpacity style={styles.side} onPress={onRight}>
          <Text style={styles.rightTxt}>{rightLabel}</Text>
        </TouchableOpacity>
      ) : <View style={styles.side} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.lg, paddingTop: 56, paddingBottom: SPACING.md, borderBottomWidth: 1, borderBottomColor: COLORS.dark3 },
  backBtn: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  backTxt: { color: COLORS.primary, fontSize: 28, lineHeight: 32 },
  center: { flex: 1, alignItems: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: COLORS.white },
  subtitle: { fontSize: 11, color: COLORS.grayLight, marginTop: 1 },
  side: { width: 40 },
  rightTxt: { color: COLORS.primary, fontSize: 14, fontWeight: '600', textAlign: 'right' },
});
