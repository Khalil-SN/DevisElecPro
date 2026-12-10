import { createClient } from '@supabase/supabase-js';

// La clé publishable est conçue pour être utilisée dans une application web.
// La sécurité des données repose sur les politiques RLS du projet Supabase.
const SUPABASE_URL = 'https://cnohkbtumjqdkxrnquxh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_F-coRSO_KYKuqs9hVjGdWg_psWaFqaR';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});
