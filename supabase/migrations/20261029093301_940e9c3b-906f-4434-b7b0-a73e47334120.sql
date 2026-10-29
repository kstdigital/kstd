DROP POLICY "Public reads published posts" ON public.blog_posts;
CREATE POLICY "Visitors read published posts" ON public.blog_posts FOR SELECT TO anon USING (status = 'published');
CREATE POLICY "Signed-in read published or staff all" ON public.blog_posts FOR SELECT TO authenticated
  USING (status = 'published' OR public.is_staff(auth.uid()));
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated;