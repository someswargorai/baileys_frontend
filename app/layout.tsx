import type { Metadata, Viewport } from "next";
import { Inter, Poppins } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next"
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const SITE_URL = "https://autobuddy.shortys.shop";
const OG_IMAGE_URL = "https://ik.imagekit.io/rbgeiol1k/autobuddy_og_image.png";
const TITLE = "AutoBuddy — Your 24/7 WhatsApp AI Assistant";
const DESCRIPTION =
  "AutoBuddy helps small business owners turn their WhatsApp into a smart, 24/7 customer assistant. Scan a QR code, upload PDFs or business info, and reply to customers automatically in seconds.";

export const viewport: Viewport = {
  themeColor: "#10B981",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: "%s | AutoBuddy",
  },
  description: DESCRIPTION,
  applicationName: "AutoBuddy",
  keywords: [
    "AutoBuddy",
    "WhatsApp AI assistant",
    "24/7 WhatsApp auto reply",
    "WhatsApp chatbot for small business",
    "PDF knowledge base WhatsApp bot",
    "WhatsApp customer support automation",
    "QR code WhatsApp bot",
  ],
  authors: [{ name: "AutoBuddy", url: SITE_URL }],
  creator: "AutoBuddy",
  publisher: "AutoBuddy",
  category: "Business Software",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "AutoBuddy",
    title: TITLE,
    description: DESCRIPTION,
    images: [
      {
        url: OG_IMAGE_URL,
        width: 1200,
        height: 630,
        alt: "AutoBuddy — Your 24/7 WhatsApp AI Assistant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE_URL],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-dvh overflow-x-hidden bg-background font-sans text-foreground">
        {children}
        <Analytics/>
        <SpeedInsights/>
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
