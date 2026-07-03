export const COLORS = {
  primary: '#2D7BFF',
  primaryDark: '#1A5FCC',
  primaryLight: '#EBF2FF',
  accent: '#00D4AA',
  accentDark: '#00A882',
  danger: '#FF4757',
  warning: '#FFA502',
  success: '#2ED573',
  info: '#1E90FF',
  dark: '#0A0F1E',
  dark2: '#131929',
  dark3: '#1E2A3E',
  gray: '#64748B',
  grayLight: '#94A3B8',
  grayXLight: '#E2E8F0',
  white: '#FFFFFF',
  surface: '#F8FAFC',
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
} as const;

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  mono: 'SpaceMono',
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
} as const;

export const API_BASE_URL = 'https://dezjsbvnpourvczctngn.supabase.co/auth/v1';
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY; //

export const MOEDA_SIMBOLO = { AOA: 'Kz', USD: '$' } as const;

export const MODULES = [
  { id: 'vendas',         label: 'Vendas',        icon: 'cart',            cor: '#2D7BFF' },
  { id: 'compras',        label: 'Compras',        icon: 'bag',             cor: '#00D4AA' },
  { id: 'rh',             label: 'Recursos\nHumanos', icon: 'people',      cor: '#A855F7' },
  { id: 'contabilidade',  label: 'Contabilidade',  icon: 'document-text',  cor: '#F59E0B' },
  { id: 'financeiro',     label: 'Financeiro',     icon: 'bar-chart',      cor: '#10B981' },
  { id: 'wallet',         label: 'X Wallet',       icon: 'wallet',         cor: '#3B82F6' },
  { id: 'marketplace',    label: 'Marketplace',    icon: 'storefront',     cor: '#EF4444' },
  { id: 'ia',             label: 'IA Insights',    icon: 'sparkles',       cor: '#8B5CF6' },
] as const;
