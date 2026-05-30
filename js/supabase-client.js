/**
 * supabase-client.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Initializes and exports the Supabase client as a singleton.
 * All modules import `supabase` from here — never instantiate separately.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
        // Persist session across tabs and page reloads using localStorage
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
    },
});
