import axios from 'axios';

// Este projecto usa Supabase via `supabase-js` (em `src/services/supabase.ts`).
// O Axios aqui não deve tentar usar `anon key` como Bearer token.
// Mantemos o cliente apenas como placeholder (se necessário no futuro).

export const api = axios.create({
  // Não usado neste projecto (Supabase via `supabase-js`).
  baseURL: '',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

