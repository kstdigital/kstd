<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Public service-detail pages use dedicated top-level routes and retain source-site copy verbatim, because each service must remain independently shareable and indexable.
- Logistics overview cards retain original source-site detail links until dedicated local service pages exist, so readers can access the full information without broken local routes.

- Staff request lifecycle and quote follow-up share the Support route with source and stage filters; legacy quote/live URLs redirect to the queue/dashboard to prevent duplicate management screens.
- Requests & quotes email replies use the authenticated thread-message action and display saved conversation history; source labels derive only from recognized service names so legacy enquiries remain identifiable without trusting arbitrary page URLs.
- Public tracking refreshes only the minimal tracking and timeline RPC projections; never subscribe public visitors directly to internal shipment tables.
- The staff dashboard shows read-only counts and attention summaries; detailed editing stays in the owning module so the home view does not duplicate worklists.
- Public service and Contact page enquiries share a validated form and server action, storing in service_requests with service context so existing staff queues remain the single enquiry workspace; Contact owner notifications run server-side after saving through the existing email provider, and delivery failures never lose the saved enquiry.
- Blog posts live in blog_posts; public pages read published rows through a server function using the publishable client, and all post HTML is sanitized with sanitizeBlogHtml on save and on render, because staff-written HTML is shown to public visitors.
- Blog article request forms reuse the shared enquiry action with a post ID; the server resolves only published article titles/slugs and saves them in request details, so article-specific leads remain in the existing permission-scoped staff queue.
- Anonymous brochure views/download starts live in brochure_visits and appear in the Support brochure tab, not as fabricated enquiries; fixed validated server writes are idempotent per offer, and staff reads use their RLS-scoped client.
