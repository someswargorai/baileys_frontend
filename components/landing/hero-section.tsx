"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { SupportPreviewCard } from "@/components/support-preview-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { METRICS, fadeUp } from "./landing-data";

export function HeroSection() {
  return (
    <section className="mx-auto max-w-6xl overflow-x-hidden px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:pt-24">
      <div className="grid items-center gap-12 lg:grid-cols-12">
        <motion.div
          initial="hidden"
          animate="visible"
          transition={{ staggerChildren: 0.08 }}
          className="min-w-0 space-y-6 lg:col-span-7"
        >
          <motion.div variants={fadeUp} transition={{ duration: 0.45 }}>
            <Badge
              variant="secondary"
              className="gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
            >
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
                <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
              </span>
              Your 24/7 WhatsApp AI Assistant
            </Badge>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="font-heading text-3xl font-bold tracking-tight sm:text-3xl lg:text-4xl"
          >
            Your friendly AI business assistant on{" "}
            <span className="bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent dark:from-emerald-400 dark:to-teal-300">
              WhatsApp, 24/7
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-md"
          >
            AutoBuddy helps small business owners turn their WhatsApp into a
            smart, 24/7 customer assistant. Simply scan a QR code, upload your
            PDFs or share your business info, and AutoBuddy replies to customers
            automatically in seconds—even when you&apos;re busy or offline.
          </motion.p>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center gap-3 pt-1"
          >
            <Button
              size="lg"
              className="gap-2 bg-emerald-600 text-white hover:bg-emerald-600/90"
              nativeButton={false}
              render={<Link href="/dashboard" />}
            >
              Start Free Workspace
              <ArrowRight className="size-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={<a href="#how-it-works" />}
            >
              See How It Works
            </Button>
          </motion.div>

          <motion.div
            variants={fadeUp}
            transition={{ duration: 0.5 }}
            className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs text-muted-foreground"
          >
            <span className="flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-500" />
              No Meta API wait time
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-500" />
              Vector RAG grounded answers
            </span>
            <span className="flex items-center gap-1.5">
              <Check className="size-3.5 text-emerald-500" />
              Pause auto-reply anytime
            </span>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="min-w-0 lg:col-span-5"
        >
          <SupportPreviewCard />
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.5 }}
        className="mt-16 grid grid-cols-2 gap-4 rounded-2xl border bg-card p-6 sm:grid-cols-4"
      >
        {METRICS.map((stat) => (
          <div key={stat.label} className="space-y-1 text-center sm:text-left">
            <div className="text-2xl font-bold tracking-tight sm:text-3xl">
              {stat.value}
            </div>
            <div className="text-xs text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
