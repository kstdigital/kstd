import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/quotes")({
  head: () => ({
    meta: [
      { title: "Quote Requests — King Shipping Trading Workspace" },
      { name: "description", content: "Website enquiries in the King Shipping Trading requests and quotes queue." },
      { property: "og:title", content: "Quote Requests — King Shipping Trading" },
      { property: "og:description", content: "Website enquiries in the King Shipping Trading requests and quotes queue." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: () => { throw redirect({ to: "/support", search: { queue: "website" }, replace: true }); },
});
