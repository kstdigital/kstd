ALTER TABLE public.shipments ADD COLUMN IF NOT EXISTS assigned_to uuid;
CREATE INDEX IF NOT EXISTS shipments_assigned_to_idx ON public.shipments(assigned_to);
CREATE INDEX IF NOT EXISTS service_requests_assigned_to_idx ON public.service_requests(assigned_to);

DROP POLICY IF EXISTS "Support staff manage requests" ON public.service_requests;
DROP POLICY IF EXISTS "Support staff view requests" ON public.service_requests;
CREATE POLICY "Super admin manages all requests" ON public.service_requests FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "Staff view own or unclaimed requests" ON public.service_requests FOR SELECT TO authenticated
  USING ((public.has_role(auth.uid(),'operations') OR public.has_role(auth.uid(),'customer_service'))
         AND (assigned_to IS NULL OR assigned_to = auth.uid()));
CREATE POLICY "Staff create requests" ON public.service_requests FOR INSERT TO authenticated
  WITH CHECK ((public.has_role(auth.uid(),'operations') OR public.has_role(auth.uid(),'customer_service'))
         AND (assigned_to IS NULL OR assigned_to = auth.uid()));
CREATE POLICY "Staff claim or edit own requests" ON public.service_requests FOR UPDATE TO authenticated
  USING ((public.has_role(auth.uid(),'operations') OR public.has_role(auth.uid(),'customer_service'))
         AND (assigned_to IS NULL OR assigned_to = auth.uid()))
  WITH CHECK (assigned_to IS NULL OR assigned_to = auth.uid());

DROP POLICY IF EXISTS "Operations staff manage shipments" ON public.shipments;
DROP POLICY IF EXISTS "Operations staff view shipments" ON public.shipments;
CREATE POLICY "Super admin manages all shipments" ON public.shipments FOR ALL TO authenticated
  USING (public.has_role(auth.uid(),'super_admin')) WITH CHECK (public.has_role(auth.uid(),'super_admin'));
CREATE POLICY "Staff view own or unclaimed shipments" ON public.shipments FOR SELECT TO authenticated
  USING ((public.has_role(auth.uid(),'operations') OR public.has_role(auth.uid(),'customer_service'))
         AND (assigned_to IS NULL OR assigned_to = auth.uid()));
CREATE POLICY "Operations create shipments" ON public.shipments FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'operations') AND (assigned_to IS NULL OR assigned_to = auth.uid()));
CREATE POLICY "Operations claim or edit own shipments" ON public.shipments FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'operations') AND (assigned_to IS NULL OR assigned_to = auth.uid()))
  WITH CHECK (assigned_to IS NULL OR assigned_to = auth.uid());

DROP POLICY IF EXISTS "Staff can read request messages" ON public.request_messages;
CREATE POLICY "Staff read messages of visible requests" ON public.request_messages FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.service_requests r WHERE r.id = request_id));

DROP POLICY IF EXISTS "Staff can read shipment updates" ON public.shipment_updates;
DROP POLICY IF EXISTS "Staff can add shipment updates" ON public.shipment_updates;
DROP POLICY IF EXISTS "Staff can edit shipment updates" ON public.shipment_updates;
DROP POLICY IF EXISTS "Staff can delete shipment updates" ON public.shipment_updates;
CREATE POLICY "Read updates of visible shipments" ON public.shipment_updates FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id));
CREATE POLICY "Add updates to own shipments" ON public.shipment_updates FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id
    AND (public.has_role(auth.uid(),'super_admin') OR s.assigned_to = auth.uid())));
CREATE POLICY "Edit updates of own shipments" ON public.shipment_updates FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id
    AND (public.has_role(auth.uid(),'super_admin') OR s.assigned_to = auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id
    AND (public.has_role(auth.uid(),'super_admin') OR s.assigned_to = auth.uid())));
CREATE POLICY "Delete updates of own shipments" ON public.shipment_updates FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.shipments s WHERE s.id = shipment_id
    AND (public.has_role(auth.uid(),'super_admin') OR s.assigned_to = auth.uid())));