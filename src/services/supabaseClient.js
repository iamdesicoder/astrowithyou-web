import { createClient } from '@supabase/supabase-js';
import { APP_CONFIG } from '../config/appConfig';

let supabaseInstance = null;

export function getSupabaseClient() {
  if (APP_CONFIG.demoMode) return null;
  if (!APP_CONFIG.supabaseUrl || !APP_CONFIG.supabaseAnonKey) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(APP_CONFIG.supabaseUrl, APP_CONFIG.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'astrowithyou_unified_auth_v1',
      },
    });
  }
  return supabaseInstance;
}

export async function getAccessToken() {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data?.session?.access_token || null;
}
