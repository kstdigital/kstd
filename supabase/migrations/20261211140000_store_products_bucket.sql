-- Public bucket for store product images (read by anonymous visitors; writes limited to store editors by existing storage policies).
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('store-products', 'store-products', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
ON CONFLICT (id) DO UPDATE
SET public = true, file_size_limit = 5242880, allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Allow store editors to replace images they uploaded.
DROP POLICY IF EXISTS "Store editors update product images" ON storage.objects;
CREATE POLICY "Store editors update product images" ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'store-products'
  AND ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
)
WITH CHECK (
  bucket_id = 'store-products'
  AND ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
);
