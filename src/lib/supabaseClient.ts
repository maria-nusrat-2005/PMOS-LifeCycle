import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    "PMOS Warning: Supabase URL or Publishable Key is missing from env. Verify .env or .env.local file configuration."
  );
}

export const supabase = createBrowserClient(supabaseUrl, supabaseAnonKey);
