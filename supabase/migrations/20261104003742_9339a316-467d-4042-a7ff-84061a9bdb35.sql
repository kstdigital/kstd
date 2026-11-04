alter table public.marketing_contacts alter column created_by set default auth.uid();
alter table public.marketing_lists alter column created_by set default auth.uid();
alter table public.marketing_sends alter column created_by set default auth.uid();

drop policy if exists "Staff can update marketing contacts" on public.marketing_contacts;
drop policy if exists "Staff can delete marketing contacts" on public.marketing_contacts;
drop policy if exists "Staff can read marketing contacts" on public.marketing_contacts;
drop policy if exists "Staff can add marketing contacts" on public.marketing_contacts;
create policy "Own or super admin marketing contacts" on public.marketing_contacts for all to authenticated
  using (public.has_role(auth.uid(),'super_admin') or (public.is_staff(auth.uid()) and created_by = auth.uid()))
  with check (public.has_role(auth.uid(),'super_admin') or (public.is_staff(auth.uid()) and created_by = auth.uid()));

drop policy if exists "Staff manage marketing lists" on public.marketing_lists;
create policy "Own or super admin marketing lists" on public.marketing_lists for all to authenticated
  using (public.has_role(auth.uid(),'super_admin') or (public.is_staff(auth.uid()) and created_by = auth.uid()))
  with check (public.has_role(auth.uid(),'super_admin') or (public.is_staff(auth.uid()) and created_by = auth.uid()));

drop policy if exists "Staff manage marketing list members" on public.marketing_list_members;
create policy "Own list members" on public.marketing_list_members for all to authenticated
  using (exists (select 1 from public.marketing_lists l where l.id = list_id))
  with check (exists (select 1 from public.marketing_lists l where l.id = list_id)
    and exists (select 1 from public.marketing_contacts c where c.id = contact_id));

drop policy if exists "Marketing staff manage marketing sends" on public.marketing_sends;
drop policy if exists "Staff can view marketing sends" on public.marketing_sends;
create policy "Own or super admin marketing sends" on public.marketing_sends for all to authenticated
  using (public.has_role(auth.uid(),'super_admin') or ((public.has_role(auth.uid(),'content_manager') or public.has_role(auth.uid(),'customer_service') or public.has_role(auth.uid(),'finance')) and created_by = auth.uid()))
  with check (public.has_role(auth.uid(),'super_admin') or ((public.has_role(auth.uid(),'content_manager') or public.has_role(auth.uid(),'customer_service') or public.has_role(auth.uid(),'finance')) and created_by = auth.uid()));