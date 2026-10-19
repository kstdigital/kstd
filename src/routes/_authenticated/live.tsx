import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/live")({
  head: () => ({
    meta: [
      { title: "Operations Dashboard — King Shipping Trading Workspace" },
      { name: "description", content: "King Shipping Trading bookings, enquiries and workspace activity at a glance." },
      { property: "og:title", content: "Operations Dashboard — King Shipping Trading" },
      { property: "og:description", content: "King Shipping Trading bookings, enquiries and workspace activity at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  beforeLoad: () => { throw redirect({ to: "/dashboard", replace: true }); },
});
