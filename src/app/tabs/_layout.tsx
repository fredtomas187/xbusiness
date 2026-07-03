import { Tabs } from 'expo-router';
import { Text, View, StyleSheet } from 'react-native';
import { useAppStore } from '@/store/app.store';
import { COLORS } from '@/constants';

function TabIcon({
  emoji,
  label,
  focused,
  badge,
}: {
  emoji: string;
  label: string;
  focused: boolean;
  badge?: boolean;
}) {
  return (
    <View style={styles.iconWrap}>
      <Text style={styles.emoji}>{emoji}</Text>
      {badge && <View style={styles.badge} />}
      <Text style={[styles.label, { color: focused ? COLORS.primary : COLORS.gray }]}>
        {label}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  const { isOffline } = useAppStore();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.dark2,
          borderTopColor: COLORS.dark3,
          height: 72,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarShowLabel: false,
      }}
    >
      {/* ── Tabs visíveis ──────────────────────────────────────────────── */}
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🏠" label="Início" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="vendas"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🛒" label="Vendas" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="financeiro"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="📊" label="Finanças" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="ia"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="🤖" label="IA" focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" label="Perfil" focused={focused} badge={isOffline} />
          ),
        }}
      />

      {/* ── Ecrãs sem tab (acedidos via router.push) ───────────────────── */}
      <Tabs.Screen name="rh"                    options={{ href: null }} />
      <Tabs.Screen name="wallet"                options={{ href: null }} />
      <Tabs.Screen name="marketplace"           options={{ href: null }} />
      <Tabs.Screen name="contabilidade"         options={{ href: null }} />
      <Tabs.Screen name="utilizadores"          options={{ href: null }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', gap: 2 },
  emoji: { fontSize: 20, lineHeight: 24 },
  label: { fontSize: 10, fontWeight: '500' },
  badge: {
    position: 'absolute',
    top: 0,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.warning,
  },
});
