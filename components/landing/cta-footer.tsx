"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function CtaSection() {
  return (
    <section className="border-t bg-muted/20 py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
        >
          <Card className="overflow-hidden border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 via-background to-teal-500/10 p-8 text-center sm:p-12">
            <div className="mx-auto max-w-2xl space-y-5">
              <div className="mx-auto flex size-11 items-center justify-center rounded-xl bg-emerald-600 text-white">
                <ShieldCheck className="size-5" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-4xl">
                Ready to automate your WhatsApp inbox?
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Create your workspace, upload your docs, and scan the QR code to
                go live in less than two minutes.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Button
                  size="lg"
                  className="gap-2 bg-emerald-600 text-white hover:bg-emerald-600/90"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  Launch Workspace Now
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="gap-2"
                  nativeButton={false}
                  render={<Link href="/dashboard" />}
                >
                  <Lock className="size-4" />
                  Sign In
                </Button>
              </div>
            </div>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}

export function LandingFooter() {
  return (
    <footer className="border-t py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-heading font-semibold text-foreground">
          <Image
            src="/autobuddy-logo.png"
            alt="AutoBuddy"
            width={20}
            height={20}
            className="size-5 rounded object-contain"
          />
          AutoBuddy
        </div>
        <div className="flex flex-wrap items-center justify-center gap-5">
          <a href="#features" className="hover:text-foreground">
            Features
          </a>
          <a href="#how-it-works" className="hover:text-foreground">
            How it Works
          </a>
          <a href="#pricing" className="hover:text-foreground">
            Pricing
          </a>
          <Link href="/dashboard" className="hover:text-foreground">
            Workspace
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <a
            href="mailto:tryautobuddy@gmail.com"
            className="flex items-center gap-1 hover:text-foreground"
          >
            <Mail className="size-3.5" />
            tryautobuddy@gmail.com
          </a>
        </div>
        <span>&copy; 2026 AutoBuddy</span>
      </div>
    </footer>
  );
}
