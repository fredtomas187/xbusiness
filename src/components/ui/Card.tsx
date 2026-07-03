import { View, ViewStyle, StyleSheet } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/constants';

interface Props { children: React.ReactNode; style?: ViewStyle; padding?: boolean }

export function Card({ children, style, padding = true }: Props) {
  return (
    <View style={[styles.card, padding && styles.padding, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: COLORS.dark3, borderRadius: RADIUS.lg },
  padding: { padding: SPACING.md },
});
