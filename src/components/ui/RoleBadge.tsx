import { View, Text, StyleSheet } from 'react-native';
import { RADIUS } from '@/constants';
import { Role, ROLE_LABELS, ROLE_CORES, ROLE_EMOJIS } from '@/types';

interface Props {
  role: Role;
  size?: 'sm' | 'md';
}

export function RoleBadge({ role, size = 'sm' }: Props) {
  const cor   = ROLE_CORES[role];
  const label = ROLE_LABELS[role];
  const emoji = ROLE_EMOJIS[role];
  const isMd  = size === 'md';

  return (
    <View style={[styles.badge, { backgroundColor: cor + '22' }, isMd && styles.badgeMd]}>
      <Text style={isMd ? styles.emojiMd : styles.emoji}>{emoji}</Text>
      <Text style={[styles.text, { color: cor }, isMd && styles.textMd]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge:   { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  badgeMd: { paddingHorizontal: 12, paddingVertical: 6 },
  emoji:   { fontSize: 11 },
  emojiMd: { fontSize: 15 },
  text:    { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  textMd:  { fontSize: 13, fontWeight: '700' },
});
