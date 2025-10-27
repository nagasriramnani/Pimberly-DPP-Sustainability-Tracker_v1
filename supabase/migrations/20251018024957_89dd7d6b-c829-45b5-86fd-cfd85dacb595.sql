-- Digital Product Passport (DPP) Schema

-- PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
  product_id TEXT PRIMARY KEY,
  product_name TEXT NOT NULL,
  category TEXT NOT NULL,
  material_composition JSONB NOT NULL,
  recyclability_score SMALLINT CHECK (recyclability_score BETWEEN 0 AND 100),
  carbon_footprint NUMERIC(8,2),
  origin_country TEXT,
  durability_index NUMERIC(3,1),
  energy_class TEXT CHECK (energy_class IN ('A+++','A++','A+','A','B','C','D')),
  lifecycle_stage TEXT,
  compliance_status TEXT CHECK (compliance_status IN ('Valid','Invalid','Pending')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- DPP RECORDS TABLE
CREATE TABLE IF NOT EXISTS public.dpp_records (
  id BIGSERIAL PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES public.products(product_id) ON DELETE CASCADE,
  dpp_json JSONB NOT NULL,
  validation_status TEXT CHECK (validation_status IN ('Valid','Invalid','Pending')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_products_compliance ON public.products(compliance_status);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_dpp_records_product ON public.dpp_records(product_id);
CREATE INDEX IF NOT EXISTS idx_dpp_records_created ON public.dpp_records(created_at DESC);

-- ENABLE ROW LEVEL SECURITY
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.dpp_records ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ POLICIES (for catalog and viewer)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'public_read_products') THEN
    CREATE POLICY "public_read_products" ON public.products FOR SELECT TO anon USING (true);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dpp_records' AND policyname = 'public_read_dpp') THEN
    CREATE POLICY "public_read_dpp" ON public.dpp_records FOR SELECT TO anon USING (true);
  END IF;
END $$;

-- BLOCK ANONYMOUS WRITES (Edge Functions will use service role)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'no_anon_insert_products') THEN
    CREATE POLICY "no_anon_insert_products" ON public.products FOR INSERT TO anon WITH CHECK (false);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'no_anon_update_products') THEN
    CREATE POLICY "no_anon_update_products" ON public.products FOR UPDATE TO anon USING (false);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'products' AND policyname = 'no_anon_delete_products') THEN
    CREATE POLICY "no_anon_delete_products" ON public.products FOR DELETE TO anon USING (false);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dpp_records' AND policyname = 'no_anon_insert_dpp') THEN
    CREATE POLICY "no_anon_insert_dpp" ON public.dpp_records FOR INSERT TO anon WITH CHECK (false);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dpp_records' AND policyname = 'no_anon_update_dpp') THEN
    CREATE POLICY "no_anon_update_dpp" ON public.dpp_records FOR UPDATE TO anon USING (false);
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'dpp_records' AND policyname = 'no_anon_delete_dpp') THEN
    CREATE POLICY "no_anon_delete_dpp" ON public.dpp_records FOR DELETE TO anon USING (false);
  END IF;
END $$;

-- KPI SUMMARY FUNCTION
CREATE OR REPLACE FUNCTION public.get_compliance_summary()
RETURNS JSON
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT json_build_object(
    'total_products', COUNT(*)::INT,
    'valid', COUNT(*) FILTER (WHERE compliance_status = 'Valid')::INT,
    'invalid', COUNT(*) FILTER (WHERE compliance_status = 'Invalid')::INT,
    'pending', COUNT(*) FILTER (WHERE compliance_status = 'Pending')::INT,
    'avg_recyclability', ROUND(AVG(recyclability_score)::NUMERIC, 1),
    'avg_carbon_footprint', ROUND(AVG(carbon_footprint)::NUMERIC, 1)
  )
  FROM public.products;
$$;

-- STORAGE BUCKETS
INSERT INTO storage.buckets (id, name, public)
VALUES ('qrcodes', 'qrcodes', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('exports', 'exports', true)
ON CONFLICT (id) DO NOTHING;

-- STORAGE POLICIES FOR QR CODES
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'qrcodes_public_select') THEN
    CREATE POLICY "qrcodes_public_select" ON storage.objects FOR SELECT TO public USING (bucket_id = 'qrcodes');
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'qrcodes_service_insert') THEN
    CREATE POLICY "qrcodes_service_insert" ON storage.objects FOR INSERT TO service_role WITH CHECK (bucket_id = 'qrcodes');
  END IF;
END $$;

-- STORAGE POLICIES FOR EXPORTS
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'exports_public_select') THEN
    CREATE POLICY "exports_public_select" ON storage.objects FOR SELECT TO public USING (bucket_id = 'exports');
  END IF;
END $$;

DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'objects' AND schemaname = 'storage' AND policyname = 'exports_service_insert') THEN
    CREATE POLICY "exports_service_insert" ON storage.objects FOR INSERT TO service_role WITH CHECK (bucket_id = 'exports');
  END IF;
END $$;