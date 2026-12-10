DROP POLICY "Store editors manage product categories" ON public.product_categories;
CREATE POLICY "Store editors add product categories" ON public.product_categories FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));
CREATE POLICY "Store editors update product categories" ON public.product_categories FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));
CREATE POLICY "Store editors delete product categories" ON public.product_categories FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));

DROP POLICY "Store editors manage products" ON public.store_products;
CREATE POLICY "Store editors add products" ON public.store_products FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));
CREATE POLICY "Store editors update products" ON public.store_products FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));
CREATE POLICY "Store editors delete products" ON public.store_products FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'super_admin')) OR (SELECT public.has_role((SELECT auth.uid()), 'content_manager')));