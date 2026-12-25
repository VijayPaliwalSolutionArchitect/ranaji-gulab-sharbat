"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import type { Locale } from "@/lib/i18n";

export interface CartClientItem {
  skuId: string;
  sku: string;
  productSlug: string;
  productName: string;
  variantLabel: string;
  unitPricePaise: number;
  maxPerOrder: number;
  quantity: number;
}

export interface ClientUser {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: "CUSTOMER" | "OPERATOR" | "ADMIN";
  preferredLocale: string;
  marketingOptIn: boolean;
  emailVerified: boolean;
}

interface AppContextValue {
  theme: "light" | "dark";
  toggleTheme: () => void;
  locale: Locale;
  setLocale: (loc: Locale) => void;
  user: ClientUser | null;
  authLoading: boolean;
  refreshUser: () => Promise<void>;
  cart: CartClientItem[];
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: Omit<CartClientItem, "quantity">, qty?: number) => void;
  updateCartQty: (skuId: string, qty: number) => void;
  removeFromCart: (skuId: string) => void;
  clearCart: () => void;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  toast: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);
const CART_KEY = "ranaji_cart_v1";
const THEME_KEY = "ranaji_theme_v1";
const LOCALE_KEY = "ranaji_locale_v1";

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [locale, setLocaleState] = useState<Locale>("en");
  const [user, setUser] = useState<ClientUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartClientItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user: ClientUser | null };
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    // Hydrate theme
    const savedTheme = localStorage.getItem(THEME_KEY);
    if (savedTheme === "dark" || savedTheme === "light") {
      setTheme(savedTheme);
      document.documentElement.setAttribute("data-theme", savedTheme);
    } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      // Keep light as default brand presentation unless explicitly toggled
      document.documentElement.setAttribute("data-theme", "light");
    }

    // Hydrate locale
    const savedLocale = localStorage.getItem(LOCALE_KEY);
    if (savedLocale === "en" || savedLocale === "hi") {
      setLocaleState(savedLocale);
    }

    // Hydrate guest cart
    try {
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) {
        const parsed = JSON.parse(savedCart) as CartClientItem[];
        if (Array.isArray(parsed)) setCart(parsed);
      }
    } catch {
      // ignore corrupted storage
    }

    void refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore
    }
  }, [cart]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
      return next;
    });
  }, []);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
    localStorage.setItem(LOCALE_KEY, loc);
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartClientItem, "quantity">, qty = 1) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.skuId === item.skuId);
        if (existing) {
          const nextQty = Math.min(item.maxPerOrder, existing.quantity + qty);
          showToast(
            nextQty === existing.quantity
              ? `Pilot limit reached (max ${item.maxPerOrder} per order).`
              : `Updated ${item.productName} (${nextQty} in bag)`
          );
          return prev.map((i) => (i.skuId === item.skuId ? { ...i, quantity: nextQty } : i));
        }
        showToast(`Added ${item.productName} to bag`);
        return [...prev, { ...item, quantity: Math.min(item.maxPerOrder, Math.max(1, qty)) }];
      });
      setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((skuId: string, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) return prev.filter((i) => i.skuId !== skuId);
      return prev.map((i) =>
        i.skuId === skuId ? { ...i, quantity: Math.min(i.maxPerOrder, qty) } : i
      );
    });
  }, []);

  const removeFromCart = useCallback((skuId: string) => {
    setCart((prev) => prev.filter((i) => i.skuId !== skuId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        locale,
        setLocale,
        user,
        authLoading,
        refreshUser,
        cart,
        cartCount,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        chatOpen,
        setChatOpen,
        toast,
        showToast,
      }}
    >
      <MotionConfig reducedMotion="user">
        {children}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-sm border border-[#d5ab66]/60 bg-[#7a1836] px-5 py-3 text-xs tracking-wide text-[#f8eee3] shadow-2xl"
            >
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionConfig>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProviders");
  return ctx;
}
