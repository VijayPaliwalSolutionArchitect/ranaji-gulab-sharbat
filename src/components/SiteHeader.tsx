"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ShoppingBag,
  User,
  Menu,
  X,
  Sun,
  Moon,
  Search,
  ShieldCheck,
  Flower2,
} from "lucide-react";
import { useApp } from "@/components/AppProviders";
import { getDictionary } from "@/lib/i18n";
import { CommandSearch } from "@/components/CommandSearch";
import { MarketSwitcher } from "@/components/MarketSwitcher";

export function SiteHeader() {
  const { theme, toggleTheme, locale, setLocale, cartCount, setCartOpen, user } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const t = getDictionary(locale);

  const navLinks = [
    { href: "/", label: t.nav.home },
    { href: "/product/chaitri-gulab", label: t.nav.product },
    { href: "/making", label: t.nav.making },
    { href: "/shop", label: t.nav.shop },
    { href: "/recipes", label: t.nav.recipes },
    { href: "/hospitality", label: t.nav.hospitality },
    { href: "/trace", label: t.nav.trace },
  ];

  return (
    <header className="sticky top-0 z-40">
      <div className="bg-[#681531] px-4 py-2 text-center text-[10px] tracking-[0.2em] text-[#eedfc9] uppercase">
        {t.announcement}
      </div>
      <div className="border-b border-[var(--line)] bg-[var(--bg-page)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 text-[#a8244b] dark:text-[#e2b878]"
            aria-label="RANAJI Home"
          >
            <Flower2 className="h-5 w-5 text-[var(--gold)]" strokeWidth={1.6} />
            <span className="font-editorial text-2xl font-medium tracking-[0.14em] text-[var(--wine)]">
              RANAJI
            </span>
          </Link>

          <nav className="hidden items-center gap-5 lg:flex" aria-label="Primary">
            {navLinks.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-[11px] font-medium tracking-[0.12em] uppercase transition-colors ${
                    active ? "text-[var(--gold)]" : "text-[var(--ink-primary)] hover:text-[var(--rose)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <CommandSearch />
            <MarketSwitcher />
            <Link
              href="/search"
              aria-label="Search"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--line)] text-[var(--ink-primary)] hover:border-[var(--gold)] sm:hidden"
            >
              <Search className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "hi" : "en")}
              className="h-9 rounded-sm border border-[var(--line)] px-2.5 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--gold)] cursor-pointer"
              aria-label="Toggle language"
            >
              {locale === "en" ? "हिं" : "EN"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--line)] text-[var(--ink-primary)] hover:border-[var(--gold)] cursor-pointer"
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} theme`}
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {user && ["ADMIN", "OPERATOR"].includes(user.role) && (
              <Link
                href="/admin"
                className="hidden h-9 items-center gap-1 rounded-sm border border-[var(--gold)]/60 px-2.5 text-[10px] font-semibold tracking-wider text-[var(--gold)] uppercase hover:bg-[var(--gold)]/10 md:flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              className="flex h-9 items-center gap-1.5 rounded-sm border border-[var(--line)] px-3 text-[11px] font-medium tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--gold)]"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : t.nav.account}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex h-9 items-center gap-1.5 rounded-sm bg-[#a8244b] px-3 text-[11px] font-semibold tracking-wider text-[#fbf8f2] uppercase hover:bg-[#c2315b] cursor-pointer"
              aria-label="Open shopping bag"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-[var(--line)] lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            className="border-t border-[var(--line)] bg-[var(--bg-surface)] px-5 py-4 lg:hidden"
            aria-label="Mobile"
          >
            <div className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-xs font-medium tracking-[0.14em] uppercase hover:text-[var(--gold)]"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/journal"
                onClick={() => setMobileOpen(false)}
                className="py-1 text-xs font-medium tracking-[0.14em] uppercase hover:text-[var(--gold)]"
              >
                {t.nav.journal}
              </Link>
              <Link
                href="/gifting"
                onClick={() => setMobileOpen(false)}
                className="py-1 text-xs font-medium tracking-[0.14em] uppercase hover:text-[var(--gold)]"
              >
                Gifting
              </Link>
              {user && ["ADMIN", "OPERATOR"].includes(user.role) && (
                <Link
                  href="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="py-1 text-xs font-semibold tracking-[0.14em] text-[var(--gold)] uppercase"
                >
                  {t.nav.admin} Console
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
