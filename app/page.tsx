import { LandingPage } from "@/components/landing-page";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "AutoBuddy",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  url: "https://autobuddy.shortys.shop",
  description:
    "AutoBuddy helps small business owners turn their WhatsApp into a smart, 24/7 customer assistant. Scan a QR code, upload PDFs or business info, and reply automatically in seconds.",
  offers: [
    {
      "@type": "Offer",
      name: "Starter 7-Day Free Trial",
      price: "0",
      priceCurrency: "INR",
    },
    {
      "@type": "Offer",
      name: "Pro Monthly",
      price: "100",
      priceCurrency: "INR",
    },
    {
      "@type": "Offer",
      name: "Pro Annual",
      price: "1200",
      priceCurrency: "INR",
    },
  ],
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
