"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { BookOpen, Bot, CheckCheck, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const SCENARIOS = [
  {
    question:
      "Hey! Do you offer a 14-day refund on annual plans, and can I upload PDF manuals?",
    time: "9:41 AM",
    sources: "billing_faq.pdf & knowledge_guide.txt",
    reply:
      "Yes! All annual plans include a full 14-day money-back guarantee. You can also upload PDF manuals or paste text directly in the Docs tab—replies update instantly.",
    latency: "1.1s",
  },
  {
    question:
      "What are your weekend support hours and do you ship internationally?",
    time: "2:15 PM",
    sources: "store_policies.pdf & shipping_rates.txt",
    reply:
      "We ship to 40+ countries with tracked delivery in 3–5 business days, and our WhatsApp AI assistant is online 24/7 including weekends!",
    latency: "0.9s",
  },
];

export function SupportPreviewCard() {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [step, setStep] = useState(1);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    const runCycle = () => {
      setStep(1);
      timers.push(setTimeout(() => setStep(2), 750));
      timers.push(setTimeout(() => setStep(3), 1500));
      timers.push(
        setTimeout(() => {
          setStep(0);
          timers.push(
            setTimeout(() => {
              setScenarioIdx((prev) => (prev + 1) % SCENARIOS.length);
              runCycle();
            }, 350)
          );
        }, 4800)
      );
    };

    const initialTimer = setTimeout(runCycle, 150);
    return () => {
      clearTimeout(initialTimer);
      timers.forEach(clearTimeout);
    };
  }, []);

  const current = SCENARIOS[scenarioIdx];

  return (
    <Card className="w-full min-w-0 max-w-full overflow-hidden border py-0 shadow-xl">
      <CardHeader className="border-b bg-muted/30 px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
              <Bot className="size-4" />
            </div>
            <div className="min-w-0">
              <CardTitle className="truncate text-sm">
                Support Assistant
              </CardTitle>
              <CardDescription className="truncate text-[11px]">
                WhatsApp Linked &middot; Auto-reply active
              </CardDescription>
            </div>
          </div>
          <Badge
            variant="secondary"
            className="shrink-0 gap-1 text-[10px] text-emerald-600 dark:text-emerald-400"
          >
            <Zap className="size-3" />
            {current.latency}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="h-[300px] min-w-0 space-y-3.5 overflow-hidden bg-muted/15 p-4 sm:h-[276px]">
        <AnimatePresence>
          {step >= 1 && (
            <motion.div
              key={`q-${scenarioIdx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex justify-start"
            >
              <div className="max-w-[85%] rounded-2xl rounded-tl-sm border bg-background px-3.5 py-2.5 text-xs shadow-2xs">
                <p>{current.question}</p>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  {current.time}
                </span>
              </div>
            </motion.div>
          )}

          {step >= 2 && (
            <motion.div
              key={`s-${scenarioIdx}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="flex min-w-0 items-center gap-2 rounded-lg border border-dashed bg-background/80 px-3 py-1.5 text-[11px] text-muted-foreground"
            >
              <BookOpen className="size-3.5 shrink-0 text-emerald-500" />
              <span className="min-w-0 truncate">
                Matched{" "}
                <span className="font-medium text-foreground">
                  {current.sources}
                </span>
              </span>
            </motion.div>
          )}

          {step >= 3 && (
            <motion.div
              key={`r-${scenarioIdx}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="flex justify-end"
            >
              <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-emerald-600 px-3.5 py-2.5 text-xs text-white shadow-sm">
                <p className="leading-relaxed">{current.reply}</p>
                <div className="mt-1 flex items-center justify-end gap-1 text-[10px] text-emerald-100">
                  <span>{current.time}</span>
                  <CheckCheck className="size-3" />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </CardContent>
    </Card>
  );
}
