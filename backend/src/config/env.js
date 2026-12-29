import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

function cleanUrl(raw) {
  return (raw || '').trim().replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');
}

const rawServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const isPlaceholderServiceKey =
  !rawServiceKey ||
  rawServiceKey.includes('PASTE_YOUR_') ||
  rawServiceKey.includes('your-supabase-');

export const env = {
  port: Number(process.env.PORT || 5000),
  nodeEnv: process.env.NODE_ENV || 'development',
  frontendOrigin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  supabaseUrl: cleanUrl(process.env.SUPABASE_URL),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: isPlaceholderServiceKey ? '' : rawServiceKey,
  initialItOfficerName: (process.env.INITIAL_IT_OFFICER_NAME || '').trim(),
  initialItOfficerEmail: (process.env.INITIAL_IT_OFFICER_EMAIL || '').trim(),
  initialItOfficerPassword: process.env.INITIAL_IT_OFFICER_PASSWORD || '',
};

export const isSupabasePublicConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
export const isSupabaseAdminConfigured = Boolean(env.supabaseUrl && env.supabaseServiceRoleKey);
