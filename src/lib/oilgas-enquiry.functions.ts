import { createServerFn } from "@tanstack/react-start";
import { enquiryRecord, oilGasEnquirySchema, type StoreEnquiryProduct } from "./oilgas-enquiry";

export const submitOilGasEnquiry = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => oilGasEnquirySchema.parse(input))
  .handler(async ({ data }) => {
    if (data.website) return { ok: false, message: "Please try again." };
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let blog: { id: string; title: string; slug: string } | undefined;
    if (data.blogPostId) {
      const { data: post, error: postError } = await supabaseAdmin.from("blog_posts")
        .select("id, title, slug").eq("id", data.blogPostId).eq("status", "published").single();
      if (postError || !post) return { ok: false, message: "This article is no longer available. Please contact us directly." };
      blog = post;
    }
    let product: StoreEnquiryProduct | undefined;
    if (data.productId) {
      const { data: found, error: productError } = await supabaseAdmin.from("store_products")
        .select("id, name, slug, price, currency").eq("id", data.productId).eq("is_published", true).single();
      if (productError || !found) return { ok: false, message: "This product is no longer available. Please contact us directly." };
      product = { ...found, price: Number(found.price) };
    }
    const { count, error: limitError } = await supabaseAdmin.from("service_requests")
      .select("id", { count: "exact", head: true })
      .eq("contact_email", data.email)
      .gte("created_at", new Date(Date.now() - 15 * 60 * 1000).toISOString());
    if (limitError) return { ok: false, message: "We could not submit your enquiry. Please try again." };
    if ((count ?? 0) >= 5) return { ok: false, message: "Too many enquiries. Please wait 15 minutes before trying again." };
    const { data: saved, error } = await supabaseAdmin.from("service_requests")
      .insert(enquiryRecord(data, blog, product)).select("id, request_number").single();
    if (error || !saved) return { ok: false, message: "We could not save your enquiry. Please try again." };
    if (data.service === "Contact us" || blog || product) {
      let emailSent = false;
      try {
        const { notifyContactEnquiry } = await import("./contact-enquiry-email.server");
        const notification = await notifyContactEnquiry(data, saved.request_number, blog, product);
        emailSent = notification.sent;
        if (!notification.sent) console.error("Contact enquiry notification failed", notification.reason);
      } catch {
        console.error("Contact enquiry notification failed unexpectedly");
      }
      return { ok: true, emailSent, message: `Enquiry received. Your reference is ${saved.request_number}.` };
    }
    return { ok: true, message: `Enquiry received. Your reference is ${saved.request_number}.` };
  });