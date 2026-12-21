import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    !supabaseUrl.includes('your-project-id') &&
    !supabaseAnonKey.includes('your-supabase-anon-key')
);

if (!isSupabaseConfigured) {
  console.warn(
    'MyCloud Vault: Supabase environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) are missing or unconfigured. See .env.example.'
  );
}

export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  }
);

export const VAULT_BUCKET = 'vault-files';

// Supabase Free Tier constraints
export const FREE_TIER_LIMITS = {
  MAX_STORAGE_BYTES: 1 * 1024 * 1024 * 1024, // 1 GB
  MAX_FILE_SIZE_BYTES: 50 * 1024 * 1024, // 50 MB per single upload
  DB_SIZE_MB: 500,
  EGRESS_GB_PER_MONTH: 5,
  INACTIVITY_PAUSE_DAYS: 7,
} as const;
