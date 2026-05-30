/**
 * supabase-client.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Initializes and exports the Supabase client as a singleton.
 * All modules import `supabase` from here — never instantiate separately.
 *
 * With Vite, @supabase/supabase-js is installed as an npm package and bundled
 * at build time — no CDN dependency at runtime.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error(
        '[FinTrack] Supabase credentials are missing.\n' +
        'Create a .env.local file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.\n' +
        'See .env.example for reference.'
    );
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        persistSession:    true,
        autoRefreshToken:  true,
        detectSessionInUrl: true,
    },
});
