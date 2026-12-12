import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard", "/super-admin", "/api/", "/qr"],
      },
    ],
    sitemap: "https://autobuddy.shortys.shop/sitemap.xml",
  };
}
