/**
 * config.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Central application configuration.
 *
 * Supabase credentials are injected at build time from environment variables:
 *   - Local dev  → .env.local  (never committed to Git)
 *   - Production → Vercel environment variable settings
 *
 * How to set up:
 *   1. Copy .env.example to .env.local
 *   2. Fill in your Supabase Project URL and anon key
 *   3. In Vercel: Settings → Environment Variables → add both keys
 *
 * Variable prefix VITE_ is required for Vite to expose them in the browser.
 * ─────────────────────────────────────────────────────────────────────────────
 */

export const SUPABASE_URL      = import.meta.env.VITE_SUPABASE_URL;
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

/** Default monthly budget in BRL — Brazilian minimum wage 2026 */
export const DEFAULT_BUDGET = 1621.00;

/**
 * Budget status thresholds (ratio of monthly_budget spent).
 * GREEN  → below 70%
 * YELLOW → 70–90%
 * RED    → above 90%
 */
export const BUDGET_THRESHOLDS = {
    GREEN:  0.70,
    YELLOW: 0.90,
};

/** Expense categories */
export const CATEGORIES = [
    { value: 'food',          label: 'Alimentação'    },
    { value: 'transport',     label: 'Transporte'     },
    { value: 'health',        label: 'Saúde'          },
    { value: 'home',          label: 'Casa / Moradia' },
    { value: 'education',     label: 'Educação'       },
    { value: 'clothing',      label: 'Vestuário'      },
    { value: 'leisure',       label: 'Lazer'          },
    { value: 'subscriptions', label: 'Assinaturas'    },
    { value: 'personal',      label: 'Pessoal'        },
    { value: 'other',         label: 'Outros'         },
];

/** Payment method type options */
export const PAYMENT_TYPES = [
    { value: 'credit', label: 'Cartão de Crédito' },
    { value: 'debit',  label: 'Cartão de Débito'  },
    { value: 'pix',    label: 'Pix'               },
    { value: 'cash',   label: 'Dinheiro'          },
    { value: 'other',  label: 'Outro'             },
];
