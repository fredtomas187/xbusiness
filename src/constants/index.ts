export const COLORS = {
  // Primary: Dourado (gold)
  primary: '#D4AF37',
  primaryDark: '#B8860B',
  primaryLight: '#FFE8A1',

  // Accent: Verde
  accent: '#10B981',
  accentDark: '#0E9A6C',

  // Standard semantic colors
  danger: '#FF4757',
  warning: '#D4AF37',
  success: '#10B981',
  info: '#1E90FF',

  // Background / surfaces: branco
  dark: '#0A0F1E',
  dark2: '#131929',
  dark3: '#1E2A3E',
  gray: '#FFFFFF',
  grayLight: '#F3F4F6',
  grayXLight: '#F8FAFC',
  white: '#FFFFFF',
  surface: '#FFFFFF',

  // Text
  text: '#0F172A',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  // Liquid glass specifics
  glassBackground: 'rgba(255,255,255,0.06)',
  glassHighlight: 'rgba(255,255,255,0.12)',
  glassBorder: 'rgba(255,255,255,0.14)',
  glassShadow: 'rgba(2,6,23,0.6)',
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
