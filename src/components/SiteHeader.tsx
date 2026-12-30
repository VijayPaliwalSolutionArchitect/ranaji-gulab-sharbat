"use client";

import React, { useEffect, useState } from "react";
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

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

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
      <div className="band-announcement px-3 py-2 text-center text-[9.5px] leading-snug tracking-[0.09em] uppercase sm:px-4 sm:text-[10px] sm:tracking-[0.2em]">
        {t.announcement}
      </div>
      <div className="border-b border-[var(--line)] bg-[var(--bg-page)]/92 backdrop-blur-md">
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-2 px-3 sm:h-[74px] sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex min-w-0 shrink-0 items-center gap-2 text-[#a8244b] dark:text-[#e2b878]"
            aria-label="RANAJI Home"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo.png"
              alt="RANAJI Crest"
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-sm object-cover ring-1 ring-[var(--gold)]/45 shadow-xs"
            />
            <span className="font-editorial text-xl font-medium tracking-[0.12em] text-[var(--wine)] sm:text-2xl sm:tracking-[0.14em]">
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
                  aria-current={active ? "page" : undefined}
                  className={`text-[11px] font-medium tracking-[0.12em] uppercase transition-colors ${
                    active ? "text-[var(--gold-text)] font-semibold" : "text-[var(--ink-primary)] hover:text-[var(--rose)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <div className="hidden md:block">
              <CommandSearch />
            </div>
            <div className="hidden sm:block">
              <MarketSwitcher />
            </div>
            <Link
              href="/search"
              aria-label="Search"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--line)] text-[var(--ink-primary)] hover:border-[var(--rose)] md:hidden"
            >
              <Search className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => setLocale(locale === "en" ? "hi" : "en")}
              className="hidden h-9 shrink-0 rounded-sm border border-[var(--line)] px-2.5 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--rose)] sm:inline-flex sm:items-center cursor-pointer"
              aria-label="Toggle language"
            >
              {locale === "en" ? "हिं" : "EN"}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-[var(--line)] px-2.5 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--rose)] cursor-pointer"
              aria-label={`Switch to ${theme === "light" ? "Azure (midnight)" : "Amber (daylight)"} theme`}
              title={`Theme: ${theme === "light" ? "Amber" : "Azure"}`}
            >
              {theme === "light" ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5 text-[var(--gold)]" />}
              <span className="hidden xl:inline">{theme === "light" ? "Amber" : "Azure"}</span>
            </button>

            {user && ["ADMIN", "OPERATOR"].includes(user.role) && (
              <Link
                href="/admin"
                className="hidden h-9 items-center gap-1 rounded-sm border border-[var(--gold)]/60 px-2.5 text-[10px] font-semibold tracking-wider text-[var(--gold-text)] uppercase hover:bg-[var(--gold)]/10 md:flex"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}

            <Link
              href={user ? "/account" : "/login"}
              aria-label={user ? `Account: ${user.name}` : "Sign in or Account"}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-sm border border-[var(--line)] px-2.5 sm:px-3 text-[11px] font-medium tracking-wider text-[var(--ink-primary)] uppercase hover:border-[var(--rose)]"
            >
              <User className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{user ? user.name.split(" ")[0] : t.nav.account}</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-sm bg-[#a8244b] px-2.5 sm:px-3 text-[11px] font-semibold tracking-wider text-[#fbf8f2] uppercase hover:bg-[#c2315b] cursor-pointer"
              aria-label={`Open shopping bag (${cartCount} items)`}
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>{cartCount}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-[var(--line)] lg:hidden cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <nav
            id="mobile-nav"
            className="animate-panel-enter border-t border-[var(--line)] bg-[var(--bg-surface)] px-5 py-4 lg:hidden"
            aria-label="Mobile"
          >
            <div className="mb-4 flex flex-wrap items-center gap-2 border-b border-[var(--line)] pb-3 sm:hidden">
              <MarketSwitcher />
              <button
                type="button"
                onClick={() => setLocale(locale === "en" ? "hi" : "en")}
                className="h-9 rounded-sm border border-[var(--line)] px-3 text-[10px] font-semibold tracking-wider text-[var(--ink-primary)] uppercase cursor-pointer"
              >
                {locale === "en" ? "Switch to हिं" : "Switch to EN"}
              </button>
            </div>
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
