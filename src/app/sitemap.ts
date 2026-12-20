import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const routes = [
    "",
    "/shop",
    "/product/chaitri-gulab",
    "/product/mewar-gift-box",
    "/our-story",
    "/making",
    "/recipes",
    "/gifting",
    "/journal",
    "/hospitality",
    "/trace",
    "/faq",
    "/contact",
    "/food-information",
    "/shipping",
    "/returns-refunds",
    "/privacy",
    "/terms",
  ];
  return routes.map((r) => ({
    url: `${base}${r}`,
    lastModified: new Date(),
    changeFrequency: r === "" ? "weekly" : "monthly",
    priority: r === "" ? 1.0 : r.startsWith("/product") || r === "/shop" ? 0.9 : 0.7,
  }));
}
