import { COLORS, RADIUS, SPACING } from '@/constants';
import { BlurView } from 'expo-blur';
import { Platform, StyleSheet, View, ViewStyle } from 'react-native';

interface Props { children: React.ReactNode; style?: ViewStyle; padding?: boolean }

export function Card({ children, style, padding = true }: Props) {
  return (
    <View style={[styles.container, style]}>
      <BlurView intensity={70} tint="default" style={styles.blur}>
        <View style={[styles.card, padding && styles.padding]}>{children}</View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    shadowColor: COLORS.glassShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: Platform.OS === 'android' ? 8 : 0,
  },
  blur: {
    padding: 0,
  },
  card: {
    backgroundColor: COLORS.glassBackground,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  padding: { padding: SPACING.md },
});
