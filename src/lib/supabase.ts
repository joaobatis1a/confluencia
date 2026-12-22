import { createClient } from '@supabase/supabase-js'
import { supabaseMock } from './supabaseMock'

// Fonte de dados. Padrão: "mock" (banco em memória, sem nenhum projeto no ar).
// Para religar o Supabase real, defina VITE_DATA_SOURCE=supabase junto com
// VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local (copie de .env.example).
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured =
  import.meta.env.VITE_DATA_SOURCE === 'supabase' && Boolean(supabaseUrl && supabaseAnonKey)

if (import.meta.env.VITE_DATA_SOURCE === 'supabase' && !isSupabaseConfigured) {
  console.warn('[supabase] VITE_DATA_SOURCE=supabase exige VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no .env.local.')
}

// Com o Supabase real, createClient usa um placeholder se faltar configuração,
// para o app não cair em tela branca. No modo mock o cliente é o banco em memória.
const clienteReal = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseAnonKey || 'placeholder-anon-key')

export const supabase = (isSupabaseConfigured ? clienteReal : supabaseMock) as typeof clienteReal
