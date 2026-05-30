/**
 * config.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Supabase project credentials.
 *
 * How to find these values:
 *   1. Go to your Supabase project dashboard
 *   2. Navigate to Settings → API
 *   3. Copy "Project URL" and "anon / public" key
 *
 * IMPORTANT: The anon key is safe to commit and expose in client-side code.
 * Never use the service_role key in the browser.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SUPABASE_URL     = 'PASTE_YOUR_SUPABASE_URL_HERE';
export const SUPABASE_ANON_KEY = 'PASTE_YOUR_SUPABASE_ANON_KEY_HERE';

/** Default monthly budget in BRL — current Brazilian minimum wage (2026) */
export const DEFAULT_BUDGET = 1621.00;

/**
 * Budget status thresholds (percentage of monthly_budget spent).
 * GREEN  = safe zone
 * YELLOW = warning zone
 * RED    = over or near limit
 */
export const BUDGET_THRESHOLDS = {
    GREEN:  0.70,   // below 70% → green
    YELLOW: 0.90,   // 70–90%   → yellow
    // above 90%    →  red
};

/** Expense categories available throughout the app */
export const CATEGORIES = [
    { value: 'food',          label: 'Alimentação'       },
    { value: 'transport',     label: 'Transporte'        },
    { value: 'health',        label: 'Saúde'             },
    { value: 'home',          label: 'Casa / Moradia'    },
    { value: 'education',     label: 'Educação'          },
    { value: 'clothing',      label: 'Vestuário'         },
    { value: 'leisure',       label: 'Lazer'             },
    { value: 'subscriptions', label: 'Assinaturas'       },
    { value: 'personal',      label: 'Pessoal'           },
    { value: 'other',         label: 'Outros'            },
];

/** Payment method type options */
export const PAYMENT_TYPES = [
    { value: 'credit', label: 'Cartão de Crédito' },
    { value: 'debit',  label: 'Cartão de Débito'  },
    { value: 'pix',    label: 'Pix'               },
    { value: 'cash',   label: 'Dinheiro'           },
    { value: 'other',  label: 'Outro'              },
];
