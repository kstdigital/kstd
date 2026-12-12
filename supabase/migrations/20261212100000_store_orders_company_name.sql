ALTER TABLE public.store_orders ADD COLUMN IF NOT EXISTS company_name text;
UPDATE public.store_orders SET company_name = COALESCE(NULLIF(company_name, ''), 'Not provided') WHERE company_name IS NULL;
ALTER TABLE public.store_orders ALTER COLUMN company_name SET DEFAULT '';
ALTER TABLE public.store_orders ALTER COLUMN company_name SET NOT NULL;
