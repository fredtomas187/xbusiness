import { View, Text, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants';

interface DataPoint { label: string; value: number }

interface Props {
  data: DataPoint[];
  color?: string;
  title?: string;
  height?: number;
}

export function MiniBarChart({ data, color = COLORS.primary, title, height = 80 }: Props) {
  const max = Math.max(...data.map((d) => d.value), 1);

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <View style={[styles.chart, { height }]}>
        {data.map((d, i) => (
          <View key={i} style={styles.barWrapper}>
            <View
              style={[
                styles.bar,
                {
                  height: `${Math.max((d.value / max) * 100, 4)}%`,
                  backgroundColor: color,
                },
              ]}
            />
            <Text style={styles.barLabel} numberOfLines={1}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: SPACING.sm },
  title: { fontSize: 13, fontWeight: '700', color: COLORS.grayLight },
  chart: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  barWrapper: { flex: 1, alignItems: 'center', gap: 4 },
  bar: { width: '100%', borderRadius: RADIUS.sm },
  barLabel: { fontSize: 9, color: COLORS.gray, textAlign: 'center' },
});
