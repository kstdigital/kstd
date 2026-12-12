import { useSyncExternalStore } from "react";
import { MAX_CART_LINES, MAX_LINE_QUANTITY } from "./payments";

export type CartLine = { productId: string; quantity: number };

const KEY = "kst-store-cart-v1";
const EMPTY: CartLine[] = [];
let cache: CartLine[] = EMPTY;
let loaded = false;
const listeners = new Set<() => void>();

function parse(raw: string | null): CartLine[] {
  if (!raw) return EMPTY;
  try {
    const value = JSON.parse(raw) as unknown;
    if (!Array.isArray(value)) return EMPTY;
    return value
      .filter(
        (l): l is CartLine =>
          typeof l === "object" &&
          l !== null &&
          typeof (l as CartLine).productId === "string" &&
          Number.isInteger((l as CartLine).quantity) &&
          (l as CartLine).quantity > 0,
      )
      .slice(0, MAX_CART_LINES)
      .map((l) => ({ productId: l.productId, quantity: Math.min(l.quantity, MAX_LINE_QUANTITY) }));
  } catch {
    return EMPTY;
  }
}

function read(): CartLine[] {
  if (typeof window === "undefined") return EMPTY;
  if (!loaded) {
    cache = parse(window.localStorage.getItem(KEY));
    loaded = true;
  }
  return cache;
}

function write(next: CartLine[]) {
  cache = next.length ? next : EMPTY;
  loaded = true;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    // Storage may be unavailable (private mode); the in-memory cart still works.
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = parse(e.newValue);
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

let drawerOpen = false;
const drawerListeners = new Set<() => void>();

function notifyDrawer() {
  drawerListeners.forEach((l) => l());
}

function subscribeDrawer(listener: () => void) {
  drawerListeners.add(listener);
  return () => {
    drawerListeners.delete(listener);
  };
}

export function useCartDrawerOpen() {
  return useSyncExternalStore(subscribeDrawer, () => drawerOpen, () => false);
}

export function openCartDrawer() {
  if (drawerOpen) return;
  drawerOpen = true;
  notifyDrawer();
}

export function closeCartDrawer() {
  if (!drawerOpen) return;
  drawerOpen = false;
  notifyDrawer();
}

export function setCartDrawerOpen(open: boolean) {
  if (open) openCartDrawer();
  else closeCartDrawer();
}

export function addToCart(productId: string, quantity = 1) {
  const lines = read();
  const existing = lines.find((l) => l.productId === productId);
  if (existing) {
    write(
      lines.map((l) =>
        l.productId === productId ? { ...l, quantity: Math.min(l.quantity + quantity, MAX_LINE_QUANTITY) } : l,
      ),
    );
  } else if (lines.length < MAX_CART_LINES) {
    write([...lines, { productId, quantity: Math.min(quantity, MAX_LINE_QUANTITY) }]);
  }
  openCartDrawer();
}

export function setCartQuantity(productId: string, quantity: number) {
  if (quantity <= 0) return removeFromCart(productId);
  write(read().map((l) => (l.productId === productId ? { ...l, quantity: Math.min(quantity, MAX_LINE_QUANTITY) } : l)));
}

export function removeFromCart(productId: string) {
  write(read().filter((l) => l.productId !== productId));
}

export function clearCart() {
  write(EMPTY);
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}
