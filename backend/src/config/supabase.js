import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseAdminConfigured, isSupabasePublicConfigured } from './env.js';

const clientOptions = {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
};

/**
 * Public Supabase client using the anon/publishable key.
 * Used for verifying user email/password credentials via Supabase Auth.
 */
export const supabaseAuth = isSupabasePublicConfigured
  ? createClient(env.supabaseUrl, env.supabaseAnonKey, clientOptions)
  : null;

/**
 * Trusted server-side Supabase client using the service-role / secret key.
 * NEVER exposed to the browser; used for token verification, profile role lookup,
 * and one-time initial IT Officer provisioning.
 */
export const supabaseAdmin = isSupabaseAdminConfigured
  ? createClient(env.supabaseUrl, env.supabaseServiceRoleKey, clientOptions)
  : null;

/**
 * Creates a user-scoped Supabase client when reading a user's own profile via RLS.
 */
export function createScopedSupabaseClient(accessToken) {
  if (!isSupabasePublicConfigured || !accessToken) return null;
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    ...clientOptions,
    global: {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  });
}
