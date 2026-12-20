import type { Metadata } from "next";
import "@/app/globals.css";
import { AppProviders } from "@/components/AppProviders";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { CartDrawer } from "@/components/CartDrawer";
import { AssistantWidget } from "@/components/AssistantWidget";
import { ConsentBanner } from "@/components/ConsentBanner";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "RANAJI — Chaitri Gulab Sharbat from Nathdwara, Mewar",
    template: "%s | RANAJI",
  },
  description:
    "Discover Chaitri Gulab, a distinctive rose sharbat concentrate from Nathdwara, Mewar (Rajasthan). Interactive 3D bottle, batch QR traceability, hospitality tasting enquiries and small-batch pilot ordering.",
  openGraph: {
    title: "RANAJI — A Taste Born in Mewar",
    description:
      "Chaitri Gulab rose sharbat concentrate from Nathdwara, Rajasthan. Small-batch pilot with QR traceability.",
    type: "website",
    locale: "en_IN",
    siteName: "RANAJI",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <AppProviders>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CartDrawer />
          <AssistantWidget />
          <ConsentBanner />
        </AppProviders>
      </body>
    </html>
  );
}
