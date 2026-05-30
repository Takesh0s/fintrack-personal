/**
 * auth.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Handles authentication state, session persistence, and route protection.
 *
 * Usage in any protected page:
 *   import { requireAuth, getProfile, signOut } from './auth.js';
 *   const { user, profile } = await requireAuth();
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { supabase } from './supabase-client.js';

/**
 * Retrieves the currently authenticated user.
 * Returns null if no session exists.
 *
 * @returns {Promise<import('@supabase/supabase-js').User|null>}
 */
export async function getUser() {
    const { data: { user } } = await supabase.auth.getUser();
    return user;
}

/**
 * Fetches the profile row for the given user ID.
 *
 * @param {string} userId
 * @returns {Promise<Object>} Profile record from the database
 */
export async function getProfile(userId) {
    const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (error) throw error;
    return data;
}

/**
 * Route guard for protected pages.
 * Redirects unauthenticated users to index.html.
 *
 * @returns {Promise<{ user: Object, profile: Object }>}
 */
export async function requireAuth() {
    const user = await getUser();

    if (!user) {
        window.location.replace('./index.html');
        return null;
    }

    const profile = await getProfile(user.id);
    return { user, profile };
}

/**
 * Signs the current user out and redirects to the login page.
 */
export async function signOut() {
    await supabase.auth.signOut();
    window.location.replace('./index.html');
}

/**
 * Updates the display name and/or monthly budget for the current user.
 *
 * @param {string} userId
 * @param {{ display_name?: string, monthly_budget?: number }} updates
 */
export async function updateProfile(userId, updates) {
    const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', userId);

    if (error) throw error;
}
