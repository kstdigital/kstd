- [x] Build role-aware logistics command center and corporate entry
  - [x] Admin dashboard: overview, shipments/tracking, customers & balances, invoices & payments, support/requests/quotes, client onboarding, staff & roles

- [x] Add Cloud-backed accounts, roles, core records, and chat history
  - [x] Database schema, role rules, grants, tracking lookup, seed data applied (2026-09-18; re-applied to the new backend the same day)
- [x] Add AI support chat surface and validate mobile layout (King Assist widget, knowledge base, tracking + escalation tools)
- [ ] Replace placeholder support phone/email in src/lib/kst-knowledge.ts with the real ones
- [x] Build Kingshipping home/landing page in uploaded Avelon-style design (orange industrial, bold type)
- [x] Build and link the complete King Shipping Trading About page
- [x] Refresh the admin dashboard from the supplied reference; keep all module menus visible with role locks
- [x] Feature 1: Customer & Balance Management — records, auto-calculated outstanding balance, payments/receipts, due dates, reminder records (send now or schedule) with Zoho/ZeptoMail delivery
- [x] Feature 2: Invoice & Receipt System — itemised charges, client + shipment link, issue/due dates, paid / partially paid / unpaid handled automatically from payments, branded invoice & receipt PDF download and email
- [x] Feature 3: Service Request Engine — public /request service picker with per-service questions (freight forwarding, ship agency, cargo handling, customs, warehousing, general), reference numbers, lands in the admin support queue with contact + detail panel and service filter
- [ ] Add the ZeptoMail send token so reminders actually leave the building (saved as pending until then)
  - Invoices/receipts from accounts@kingshippingtradings.com, marketing from marketing@kingshippingtradings.com
  - Scheduled reminders dispatch endpoint exists (/api/public/send-due-reminders); schedule it once the token is in

## Email + contact (done 19 Sep)
- [x] Real phone/address/hours wired into chatbot knowledge, home page, About page
- [x] ZEPTOMAIL_TOKEN saved; real sending verified (INV-2051 reminder delivered)
- [x] Overdue reminder job: raises one reminder per overdue invoice/day, sends, logs status
- [ ] Turn on automatic daily run (needs publish, then schedule against the live URL)
- [ ] First staff account + per-role module verification (needs staff email from user)

## Marketing + receipts (19 Sep)
- [x] Marketing module: new client welcome, overdue balance, shipping update templates from marketing@ (verified delivered)
- [x] Per-client reminder switch + interval, marketing opt-out, manual "Send now"
- [x] Branded payment receipt emailed from accounts@ with PDF, right after a payment is recorded
- [ ] Attach the daily run to a scheduler once the site is published

## Follow-ups (Sep 19)
- [x] Follow-up stage/note/next-date on every service request (Support requests & quotes)
- [x] Admin-set daily reminder schedule (on/off + hour) in app_settings, honoured by /api/public/send-due-reminders (?force=1 bypasses)
- [x] Chatbot already wired to real FAQs, quotes and escalation to +234 916 125 1826 / info@kingshippingtradings.com
- [x] Import screen in the workspace (/import): paste or upload CSV of clients + invoices, preview, and a "Delete demo clients" button (Finance / Super Admin only)
- [ ] Real clients + invoices actually entered by the team through /import, then demo records deleted
- [ ] Attach the daily run to a schedule against the published URL

## Website redesign (Sep 19)
- [x] Premium editorial redesign of public site; existing copy preserved verbatim (hero, about, stats, testimonials, FAQ, process, contact)
- [x] Shared SiteHeader/SiteFooter across /, /about, /maritime, /construction
- [x] New pages: /maritime (13 services), /construction (9 services) from the live site's text
- [x] Real company photos imported from the current site as CDN assets, lazy-loaded
- [x] Oil & Gas (/oil-gas) and Logistics (/logistics) detail pages built from existing company wording (homepage blurbs + About text) — original site still has no dedicated copy there; replace with the team's own wording if/when provided
- [x] "Request service" removed from the main nav (form still reachable via "Get a quote" button and homepage cards); nav is now Home, About, Maritime, Logistics, Oil & Gas, Construction, Contact
- [x] Add a dedicated Ship Chandelling page using all substantive copy and imagery from the published source page
- [x] Add a dedicated Port Stevedores page using all substantive copy and imagery from the published source page
- [x] Add a dedicated Ship Agency / Husbandry page using all substantive copy and imagery from the published source page
- [x] Add and verify a dedicated Admiralty Charts Publication page with original copy, imagery, navigation links and sitemap entry
- [x] Add and verify Security Boat Services using original copy and image, linked from Maritime, navigation, footer and sitemap
- [x] Add and verify Ship Spare Parts Supply & Repairs with original copy and image, linked from Maritime, navigation, footer and sitemap
- [x] Add and verify Bonded Terminal with original copy and image, linked from Logistics, footer and sitemap
- [x] Update Logistics Services with the supplied source-page information and images, and verify the page
- [x] Add and verify Multimodal Transport with original copy and image, linked from Logistics, footer and sitemap

## Invite-only admin access + booking status (Sep 20)
- [x] Invite-only staff accounts: Super Admin invites by email (temp password), resend invite, block access (src/lib/staff-admin.functions.ts, staff.tsx)
- [x] Two-step staff sign-in: password then 6-digit emailed code, required every time (login_codes, staff-auth.functions.ts, auth.tsx)
- [x] Public sign-up removed from /auth
- [x] Public booking status page /status — stage (booked / underway / arrived), dates, dated update log
- [x] Staff log dated shipment updates on the Shipments page (shipment_updates); status changes auto-log
- [ ] First real Super Admin invite (needs the user's email) and per-role module check
- [x] Homepage service cards: same-size images matching each service
- [x] Track page: "Book a shipment" button linking to its own page
- [x] Shrink chatbot panel on desktop and mobile
- [ ] WhatsApp Business connection (connect card was cancelled — re-offer)

## SEO growth (from uploaded brief)
- [x] Stage 1: canonical URLs on kingshippingtradings.com, sitemap, company info for Google
- [ ] Stage 2: SEO audit report (keywords, competitors, 30-day plan) — needs domain live
- [ ] Stage 3: country/port pages — needs user-approved copy

- [x] Add and verify Customs Clearance with original copy and image, linked from Logistics, footer and sitemap

- [x] Add and verify Warehousing & Storage with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Freight Forwarding with original copy and image, linked from Logistics, footer and sitemap

- [x] Add and verify Last-Mile Delivery with original copy and image, linked from Logistics, footer and sitemap

- [x] Add and verify Cargo Consolidation with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Project Cargo Handling with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Distribution Services with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Container Handling & Drayage with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Cross-Border Logistics with original copy and image, linked from Logistics, footer and sitemap
- [x] Add and verify Logistics Consulting with original copy and image, linked from Logistics, footer and sitemap
- [x] Fuel & Lubricant Delivery dedicated page
- [x] Equipment Supply dedicated page
- [x] Pipeline Support Services dedicated page
- [x] Terminal Operations Management dedicated page
- [x] Safety Equipment Supply dedicated page
- [x] Emergency Response Support dedicated page
- [x] Waste Management Services dedicated page
- [x] HSE Monitoring & Reporting dedicated page

## Oil & Gas enquiries
- [x] Contact us: matching enquiry form saves to Requests & quotes and notifies the confirmed operations inbox; REQ-1111 verified saved and email provider accepted the notification, then test entry removed.
- [x] Add and verify direct enquiry forms on all eleven service pages; test submission stored and removed.
- [ ] Enable owner email notifications — blocked by sender domain verification and recipient inbox address.

## Workspace simplification (Oct 19)
- [x] Improve Requests & quotes reply access, saved conversation history, and division/service source visibility; source rules tested.
- [ ] Verify emailing a reply while signed in — blocked: external Supabase does not provide a staff test session.
- [x] Track & trace shows saved shipment status and dated updates, refreshes every 10 seconds, and supports manual refresh; MS-4471 lookup, automatic requests, and unknown-reference feedback verified.
- [x] Declined requested marketing broadcast test: list-based marketing sends require a dedicated marketing email service; no send or inbox/image confirmation performed.
- [x] Audit overlapping dashboard and workspace sections
- [x] Simplify duplicate views without removing existing workflows
- [x] Verify queue filtering tests, clean app checks, and signed-out staff-page protection
- [ ] Verify the dashboard and request queue while signed in — blocked: external Supabase does not provide a test session
- [x] Chat launcher: green "available" dot no longer clipped by the button's round edge; badge and chat opening verified in preview

## Workspace tabs (Oct 28)
- [x] Invoices, Requests & quotes and Client onboarding: the create forms moved into their own tabs at the top of each page, sharing one tab control
- [ ] Verify the new tabs on screen while signed in — blocked: external Supabase does not provide a staff test session

## Track page booking button (Oct 28)
- [x] "Booking a vessel? Maritime booking form" no longer hidden: the support chat no longer opens itself over page content; opening and closing it by hand still greets the visitor, and the button is reachable at 1440x900, 1280x800, 998x634 and 390x844
- [ ] kingshippingtradings.com/track currently serves a hosting "This Page Does Not Exist" page — the live deployment needs republishing so the domain serves the current site

## Blog (Oct 29)
- [x] Store article-specific enquiries and show their source and article filter in Requests & quotes
- [x] Refine desktop article layout; verify at 1280px, 1920px and phone width; submit REQ-1112, confirm saved article identity, then remove only the test enquiry
- [ ] Verify article filter and saved enquiry in signed-in workspace — blocked: external Supabase has no available staff test session
- [x] Staff Blog page with full editor, drafts/publish, cover image
- [x] Public /blog list + article pages, menu, footer, sitemap
- [ ] Verify writing & publishing while signed in
- [x] Hide article type, date, reading time and author; add the shared services request form at the end
- [x] Verify a real published article and request form at desktop, 390px and 320px phone widths without page overflow

## Brochure activity (Nov 2)
- [x] Record anonymous pop-up views and successful brochure download starts without duplicating repeat reports
- [x] Show totals and dated download records in Requests & quotes
- [x] Verify real PDF download, saved activity, dismissal persistence, duplicate reports, staff read policy and clean checks; remove test activity
- [ ] Verify brochure tab while signed in — blocked: external Supabase does not provide a staff test session

## In-house store (Dec 10)
- [ ] Add product categories, product records, image storage, public catalog and staff product manager; use KST DIGITAL only, no Shopify
- [ ] Add Flutterwave checkout after its private API credential is available; verify payment callbacks server-side
- [ ] Verify product management and public catalog on desktop and mobile
