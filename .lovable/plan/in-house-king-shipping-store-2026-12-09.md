# In-house King Shipping store

## Scope
Build a store owned by King Shipping Trading on its existing website and Supabase project. Do not create or connect a Shopify store. Product browsing and the staff product manager are in scope; payment/checkout waits for the payment choice requested separately.

## Build
- Add store categories and product records, with safe public reads for published products and editing limited to Super Admin and Content Manager.
- Add product-image uploads using Supabase Storage with public image delivery and staff-only upload management.
- Add a Store area to the staff workspace for creating, editing, publishing, and removing products and categories, with product name, description, price, category, and image.
- Add a public `/shop` catalog and product detail pages, category filtering, and the existing King brand styling; link the store from public navigation.
- Add page-specific metadata for the new public pages, update the project roadmap and architecture notes, then verify the store views on desktop and mobile.

## Technical details
Use the existing KST DIGITAL Supabase backend, its role table and RLS, and the existing Supabase client. Create explicitly granted public tables and a dedicated public product-image bucket; do not use Shopify or introduce a second backend. Do not invent product listings or checkout/payment instructions.
