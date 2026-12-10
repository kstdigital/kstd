CREATE TABLE public.product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.product_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_categories TO authenticated;
GRANT ALL ON public.product_categories TO service_role;
ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view active product categories" ON public.product_categories FOR SELECT TO anon USING (is_active = true);
CREATE POLICY "Staff can view product categories" ON public.product_categories FOR SELECT TO authenticated USING (
  is_active = true
  OR (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE POLICY "Store editors manage product categories" ON public.product_categories FOR ALL TO authenticated
USING (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
)
WITH CHECK (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE INDEX product_categories_sort_order_idx ON public.product_categories (sort_order, name);
CREATE TRIGGER product_categories_updated_at BEFORE UPDATE ON public.product_categories FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TABLE public.store_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  category_id uuid REFERENCES public.product_categories(id) ON DELETE SET NULL,
  price numeric(14,2) NOT NULL DEFAULT 0,
  currency text NOT NULL DEFAULT 'NGN',
  image_url text,
  image_path text,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.store_products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.store_products TO authenticated;
GRANT ALL ON public.store_products TO service_role;
ALTER TABLE public.store_products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view published products" ON public.store_products FOR SELECT TO anon USING (is_published = true);
CREATE POLICY "Staff can view store products" ON public.store_products FOR SELECT TO authenticated USING (
  is_published = true
  OR (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE POLICY "Store editors manage products" ON public.store_products FOR ALL TO authenticated
USING (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
)
WITH CHECK (
  (SELECT public.has_role((SELECT auth.uid()), 'super_admin'))
  OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager'))
);
CREATE INDEX store_products_category_id_idx ON public.store_products (category_id);
CREATE INDEX store_products_published_idx ON public.store_products (is_published, updated_at DESC);
CREATE TRIGGER store_products_updated_at BEFORE UPDATE ON public.store_products FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE POLICY "Store editors upload product images" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'store-products'
  AND ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
);
CREATE POLICY "Store editors read product images" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'store-products'
  AND ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
);
CREATE POLICY "Store editors delete product images" ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'store-products'
  AND ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
);