import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { LandingFooter } from "@/components/landing/cta-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How AutoBuddy collects, processes, and protects your account, WhatsApp session, and knowledge base data.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    title: "1. Information We Collect",
    body: "When you create an AutoBuddy account, we collect your name, email address, and encrypted password hash. When you use the service, we store the PDFs and text documents you upload, your bot configuration, and WhatsApp conversation logs needed to generate AI replies.",
  },
  {
    title: "2. How We Use Your Data",
    body: "Your uploaded documents are converted into vector embeddings solely to answer incoming WhatsApp messages for your workspace. We never sell your data, share your knowledge base with other customers, or use your private business documents to train public AI models.",
  },
  {
    title: "3. WhatsApp Session & Encryption",
    body: "Your WhatsApp Linked Devices session credentials are stored securely in our database so your assistant stays connected 24/7. You can unlink your WhatsApp session anytime from the WhatsApp QR tab, which immediately clears your session keys.",
  },
  {
    title: "4. Payments & Billing",
    body: "Subscription payments (₹100/month or ₹1,200/year) are processed securely by Polar. AutoBuddy does not store your credit card or banking details—we only store your Polar customer ID, subscription status, and billing period dates.",
  },
  {
    title: "5. Data Retention & Deletion",
    body: "You can delete individual knowledge sources anytime from your dashboard. To request complete account and data deletion, email us at tryautobuddy@gmail.com and we will process it promptly.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <LandingNavbar />

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="mb-8 space-y-4">
          <Button
            variant="ghost"
            size="sm"
            className="-ml-2 gap-1.5 text-xs text-muted-foreground"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Button>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant="secondary"
              className="gap-1.5 border border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
            >
              <ShieldCheck className="size-3.5" />
              Legal &amp; Privacy
            </Badge>
            <span className="text-xs text-muted-foreground">
              Last updated: December 12, 2026
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            AutoBuddy respects your privacy. Here is a clear, plain-English
            summary of how we handle your account, WhatsApp sessions, and
            uploaded business documents.
          </p>
        </div>

        <Card>
          <CardContent className="divide-y p-6 sm:p-8">
            {SECTIONS.map((sec) => (
              <section key={sec.title} className="space-y-2 py-5 first:pt-0 last:pb-0">
                <h2 className="font-heading text-base font-semibold tracking-tight sm:text-lg">
                  {sec.title}
                </h2>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  {sec.body}
                </p>
              </section>
            ))}
          </CardContent>
        </Card>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-muted/30 px-5 py-4 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <Lock className="size-4 text-emerald-500" />
            Questions about privacy? Email{" "}
            <a
              href="mailto:tryautobuddy@gmail.com"
              className="font-medium text-foreground underline underline-offset-4"
            >
              tryautobuddy@gmail.com
            </a>
          </span>
          <Link
            href="/terms"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Read Terms of Service &rarr;
          </Link>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
