import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('[Supabase] AVISO: variáveis de ambiente em falta. Configura o .env');
}

const AsyncStorageAdapter = {
  getItem:    (key: string)              => AsyncStorage.getItem(key),
  setItem:    (key: string, val: string) => AsyncStorage.setItem(key, val),
  removeItem: (key: string)              => AsyncStorage.removeItem(key),
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage:          AsyncStorageAdapter,
    autoRefreshToken: true,
    persistSession:   true,
    detectSessionInUrl: false,
  },
});
