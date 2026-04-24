import { createClient } from '@supabase/supabase-js';

// Supports both the new sb_publishable_* key format and the legacy anon key.
// Prefer VITE_SUPABASE_PUBLISHABLE_KEY; fall back to VITE_SUPABASE_ANON_KEY for
// backwards-compat with any existing .env files that haven't been renamed yet.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseKey = (
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  import.meta.env.VITE_SUPABASE_ANON_KEY
) as string;

if (!supabaseUrl || !supabaseKey) {
  throw new Error(
    'Missing Supabase env vars. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in your .env file.'
  );
}

export const supabase = createClient(supabaseUrl, supabaseKey);
