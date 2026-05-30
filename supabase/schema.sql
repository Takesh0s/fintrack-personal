-- =============================================================================
-- FinTrack Personal — Database Schema
-- Run this entire file in the Supabase SQL Editor before launching the app.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- PROFILES
-- Extends Supabase auth.users with app-specific data.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
    id              UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name    TEXT        NOT NULL,
    monthly_budget  NUMERIC     NOT NULL DEFAULT 1621.00,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Automatically create a profile row when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (id, display_name, monthly_budget)
    VALUES (
        NEW.id,
        COALESCE(NEW.raw_user_meta_data->>'display_name', split_part(NEW.email, '@', 1)),
        1621.00
    );
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- -----------------------------------------------------------------------------
-- PAYMENT METHODS
-- Each profile defines their own payment methods (cards, pix, cash, etc.)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.payment_methods (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    name                TEXT        NOT NULL,
    type                TEXT        NOT NULL CHECK (type IN ('credit', 'debit', 'pix', 'cash', 'other')),
    monthly_limit       NUMERIC,                        -- optional spending limit for this method
    color               TEXT        NOT NULL DEFAULT '#6366f1',
    is_active           BOOLEAN     NOT NULL DEFAULT TRUE,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- -----------------------------------------------------------------------------
-- TRANSACTIONS
-- Every expense or income entry recorded by the user.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.transactions (
    id                  UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id          UUID        NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    payment_method_id   UUID        REFERENCES public.payment_methods(id) ON DELETE SET NULL,
    description         TEXT        NOT NULL,
    amount              NUMERIC     NOT NULL CHECK (amount > 0),
    category            TEXT        NOT NULL DEFAULT 'other',
    date                DATE        NOT NULL DEFAULT CURRENT_DATE,
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for fast monthly queries per profile
CREATE INDEX IF NOT EXISTS idx_transactions_profile_date
    ON public.transactions(profile_id, date DESC);


-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- Each user can only access their own rows. Enforced at the database level.
-- =============================================================================

ALTER TABLE public.profiles        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions    ENABLE ROW LEVEL SECURITY;

-- profiles: users can read and update only their own profile
CREATE POLICY "profiles: owner access"
    ON public.profiles FOR ALL
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- payment_methods: users can manage only their own methods
CREATE POLICY "payment_methods: owner access"
    ON public.payment_methods FOR ALL
    USING (auth.uid() = profile_id)
    WITH CHECK (auth.uid() = profile_id);

-- transactions: users can manage only their own transactions
CREATE POLICY "transactions: owner access"
    ON public.transactions FOR ALL
    USING (auth.uid() = profile_id)
    WITH CHECK (auth.uid() = profile_id);
