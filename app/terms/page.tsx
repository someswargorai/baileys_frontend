import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, FileCheck2, Scale } from "lucide-react";
import { LandingFooter } from "@/components/landing/cta-footer";
import { LandingNavbar } from "@/components/landing/landing-navbar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service governing your use of AutoBuddy, 7-day free trials, Pro subscriptions, and acceptable WhatsApp usage.",
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    body: "By creating an account or using AutoBuddy (autobuddy.shop), you agree to these Terms of Service. If you are using AutoBuddy on behalf of a business, you confirm you have authority to bind that business.",
  },
  {
    title: "2. 7-Day Free Trial & Pro Billing",
    body: "New accounts receive a 7-day free trial on the Starter plan (₹0 for 7 days). After 7 days, continued access requires an active Pro subscription (₹100/month or ₹1,200/year) billed through Polar. You can cancel or manage your subscription anytime via the Polar Customer Portal.",
  },
  {
    title: "3. Acceptable Use & WhatsApp Compliance",
    body: "AutoBuddy is built for responding to inbound customer inquiries and legitimate support automation. You agree not to use AutoBuddy for unsolicited bulk messaging, spam, phishing, harassment, or illegal activity. Accounts engaging in abuse may be suspended immediately.",
  },
  {
    title: "4. AI-Generated Responses",
    body: "AutoBuddy generates replies from the documents and instructions you provide. You are responsible for reviewing your assistant's prompts, testing replies in the Playground, and ensuring accuracy for your business.",
  },
  {
    title: "5. Service Availability & Termination",
    body: "We strive for high uptime, though WhatsApp connectivity depends on third-party network availability and your linked device session. We reserve the right to suspend accounts that violate these terms.",
  },
];

export default function TermsPage() {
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
              <Scale className="size-3.5" />
              Terms &amp; Conditions
            </Badge>
            <span className="text-xs text-muted-foreground">
              Last updated: December 12, 2026
            </span>
          </div>

          <h1 className="font-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Terms of Service
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            Simple, transparent terms for using AutoBuddy to automate your
            WhatsApp customer support.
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
            <FileCheck2 className="size-4 text-emerald-500" />
            Need help? Contact{" "}
            <a
              href="mailto:tryautobuddy@gmail.com"
              className="font-medium text-foreground underline underline-offset-4"
            >
              tryautobuddy@gmail.com
            </a>
          </span>
          <Link
            href="/privacy"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Read Privacy Policy &rarr;
          </Link>
        </div>
      </main>

      <LandingFooter />
    </div>
  );
}
