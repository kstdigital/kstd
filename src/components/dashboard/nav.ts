import {
  Banknote,
  LayoutDashboard,
  Inbox,
  LifeBuoy,
  Megaphone,
  Ship,
  Users,
  UserCog,
  Rocket,
  Upload,
  Newspaper,
  KeyRound,
  MessagesSquare,
  Store,
  Tags,
  ShoppingBag,
  CreditCard,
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
    | "/ai-settings"
    | "/posts"
    | "/store-admin";
  /** For the Store section: which tab of /store this item opens. */
  tab?: "products" | "categories" | "orders" | "payments";
  label: string;
  hint: string;
  icon: typeof Ship;
  roles: AppRole[] | "all";
  group: NavGroup;
};

export type NavGroup = "Overview" | "Clients & jobs" | "Messages" | "Website" | "Store" | "Money" | "Settings";
export const NAV_GROUPS: NavGroup[] = ["Overview", "Clients & jobs", "Messages", "Website", "Store", "Money", "Settings"];

export const NAV_ITEMS: NavItem[] = [
  {
    to: "/dashboard",
    label: "Dashboard",
    hint: "Workspace summary",
    icon: LayoutDashboard,
    roles: "all",
    group: "Overview",
  },
  {
    to: "/live-chats",
    label: "Live chats",
    hint: "Chat with visitors",
    icon: MessagesSquare,
    roles: ["customer_service", "operations"],
    group: "Messages",
  },
  {
    to: "/inbox",
    label: "Conversations",
    hint: "Replies & internal notes",
    icon: Inbox,
    roles: "all",
    group: "Messages",
  },
  {
    to: "/shipments",
    label: "Shipments",
    hint: "Cargo tracking",
    icon: Ship,
    roles: ["operations"],
    group: "Clients & jobs",
  },
  {
    to: "/customers",
    label: "Customers",
    hint: "Accounts & balances",
    icon: Users,
    roles: ["operations", "customer_service", "finance"],
    group: "Clients & jobs",
  },
  {
    to: "/invoices",
    label: "Invoices",
    hint: "Payments & receipts",
    icon: Banknote,
    roles: ["finance"],
    group: "Money",
  },
  {
    to: "/support",
    label: "Requests & quotes",
    hint: "Enquiries & follow-up",
    icon: LifeBuoy,
    roles: ["customer_service", "operations"],
    group: "Clients & jobs",
  },
  {
    to: "/onboarding",
    label: "Onboarding",
    hint: "Client progress",
    icon: Rocket,
    roles: ["operations", "customer_service"],
    group: "Clients & jobs",
  },
  {
    to: "/marketing",
    label: "Marketing",
    hint: "Client emails",
    icon: Megaphone,
    roles: ["content_manager", "customer_service", "finance"],
    group: "Messages",
  },
  {
    to: "/posts",
    label: "Blog",
    hint: "Articles, stories & blogs",
    icon: Newspaper,
    roles: "all",
    group: "Website",
  },
  {
    to: "/store-admin",
    tab: "products",
    label: "Products",
    hint: "Add products, images & prices",
    icon: Store,
    roles: ["content_manager", "finance"],
    group: "Store",
  },
  {
    to: "/store-admin",
    tab: "categories",
    label: "Categories",
    hint: "Group products",
    icon: Tags,
    roles: ["content_manager"],
    group: "Store",
  },
  {
    to: "/store-admin",
    tab: "orders",
    label: "Orders",
    hint: "Customer purchases",
    icon: ShoppingBag,
    roles: ["content_manager", "finance"],
    group: "Store",
  },
  {
    to: "/store-admin",
    tab: "payments",
    label: "Payment gateways",
    hint: "Flutterwave & Bachs",
    icon: CreditCard,
    roles: [],
    group: "Store",
  },
  {
    to: "/import",
    label: "Import data",
    hint: "Clients & invoices",
    icon: Upload,
    roles: ["finance"],
    group: "Money",
  },
  {
    to: "/staff",
    label: "Staff",
    hint: "Accounts & roles",
    icon: UserCog,
    roles: [],
    group: "Settings",
  },
  {
    to: "/ai-settings",
    label: "Chatbot AI key",
    hint: "King Assist provider",
    icon: KeyRound,
    roles: [],
    group: "Settings",
  },
];

export function canAccess(item: NavItem, roles: AppRole[]) {
  if (roles.includes("super_admin")) return true;
  if (item.roles === "all") return true;
  return item.roles.some((role) => roles.includes(role));
}
