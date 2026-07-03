import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants';

interface Props {
  label: string;
  value: string;
  accentColor?: string;
  subValue?: string;
  trend?: 'up' | 'down' | 'neutral';
}

export function KpiCard({ label, value, accentColor = COLORS.primary, subValue, trend }: Props) {
  const trendIcon = trend === 'up' ? '↑' : trend === 'down' ? '↓' : '';
  const trendColor = trend === 'up' ? COLORS.success : trend === 'down' ? COLORS.danger : COLORS.gray;

  return (
    <View style={[styles.card, { borderLeftColor: accentColor }]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color: accentColor }]}>{value}</Text>
      {subValue && (
        <View style={styles.subRow}>
          {trendIcon ? <Text style={[styles.trend, { color: trendColor }]}>{trendIcon} </Text> : null}
          <Text style={styles.sub}>{subValue}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: COLORS.dark3, borderRadius: RADIUS.md, padding: SPACING.md, borderLeftWidth: 3 },
  label: { fontSize: 11, color: COLORS.grayLight, textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 20, fontWeight: '800', marginTop: 4 },
  subRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2 },
  trend: { fontSize: 11, fontWeight: '700' },
  sub: { fontSize: 11, color: COLORS.grayLight },
});
