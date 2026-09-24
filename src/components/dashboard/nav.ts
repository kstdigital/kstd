import {
  Banknote,
  Activity,
  LayoutDashboard,
  Inbox,
  LifeBuoy,
  MailQuestion,
  Megaphone,
  Ship,
  Users,
  UserCog,
  Rocket,
  Upload,
  KeyRound,
  MessagesSquare,
} from "lucide-react";
import type { AppRole } from "@/hooks/use-session";

export type NavItem = {
  to:
    | "/dashboard"
    | "/live"
    | "/inbox"
    | "/live-chats"
    | "/shipments"
    | "/customers"
    | "/invoices"
    | "/support"
    | "/quotes"
    | "/onboarding"
    | "/marketing"
    | "/staff"
    | "/import"
    | "/ai-settings";
  label: string;
  hint: string;
  icon: typeof Ship;
  roles: AppRole[] | "all";
};

export const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    label: "Overview",
    hint: "Statistics panel",
    icon: LayoutDashboard,
    roles: "all",
  },
  {
    to: "/live",
    label: "Live desk",
    hint: "Bookings & requests",
    icon: Activity,
    roles: "all",
  },
  {
    to: "/live-chats",
    label: "Live chats",
    hint: "Chat with visitors",
    icon: MessagesSquare,
    roles: ["customer_service", "operations"],
  },
  {
    to: "/inbox",
    label: "Ops inbox",
    hint: "Threads & replies",
    icon: Inbox,
    roles: "all",
  },
  {
    to: "/shipments",
    label: "Shipments",
    hint: "Cargo tracking",
    icon: Ship,
    roles: ["operations"],
  },
  {
    to: "/customers",
    label: "Customers",
    hint: "Accounts & balances",
    icon: Users,
    roles: ["operations", "customer_service", "finance"],
  },
  {
    to: "/invoices",
    label: "Invoices",
    hint: "Payments & receipts",
    icon: Banknote,
    roles: ["finance"],
  },
  {
    to: "/support",
    label: "Support",
    hint: "Requests & quotes",
    icon: LifeBuoy,
    roles: ["customer_service", "operations"],
  },
  {
    to: "/quotes",
    label: "Quote requests",
    hint: "Website enquiries",
    icon: MailQuestion,
    roles: ["customer_service", "operations"],
  },
  {
    to: "/onboarding",
    label: "Onboarding",
    hint: "Client progress",
    icon: Rocket,
    roles: ["operations", "customer_service"],
  },
  {
    to: "/marketing",
    label: "Marketing",
    hint: "Client emails",
    icon: Megaphone,
    roles: ["content_manager", "customer_service", "finance"],
  },
  {
    to: "/import",
    label: "Import data",
    hint: "Clients & invoices",
    icon: Upload,
    roles: ["finance"],
  },
  {
    to: "/staff",
    label: "Staff",
    hint: "Accounts & roles",
    icon: UserCog,
    roles: [],
  },
  {
    to: "/ai-settings",
    label: "Chatbot AI key",
    hint: "King Assist provider",
    icon: KeyRound,
    roles: [],
  },
];

export function canAccess(item: NavItem, roles: AppRole[]) {
  if (roles.includes("super_admin")) return true;
  if (item.roles === "all") return true;
  return item.roles.some((role) => roles.includes(role));
}
