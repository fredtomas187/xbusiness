import { Stack } from 'expo-router';
import { COLORS } from '@/constants';

export default function VendasLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: COLORS.dark },
        animation: 'slide_from_right',
      }}
    />
  );
}
