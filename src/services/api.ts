import { API_BASE_URL, SUPABASE_ANON_KEY } from '@/constants'; // vamos criar isso
import axios from 'axios';

export const api = axios.create({
  baseURL: API_BASE_URL, // https://dezjsbvnpourvczctngn.supabase.co/rest/v1
  timeout: 15000,
  headers: { 
    'Content-Type': 'application/json',
    'apikey': SUPABASE_ANON_KEY, //
    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`, //
  },
});