"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { PRICING_PLANS } from "./landing-data";

export function PricingSection() {
  const [annualBilling, setAnnualBilling] = useState(false);

  return (
    <section id="pricing" className="border-t bg-muted/20 py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl space-y-4 text-center"
        >
          <Badge variant="outline">Pricing</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start with a 7-day trial, then just ₹100/mo
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            Try everything free for 7 days on Starter. Upgrade to Pro for
            ₹100/month or ₹1,200/year via Polar to keep your bot online.
          </p>

          <div className="flex items-center justify-center gap-3 pt-2 text-sm">
            <span
              className={!annualBilling ? "font-medium" : "text-muted-foreground"}
            >
              Monthly (₹100/mo)
            </span>
            <Switch
              checked={annualBilling}
              onCheckedChange={setAnnualBilling}
              aria-label="Toggle annual billing"
            />
            <span
              className={annualBilling ? "font-medium" : "text-muted-foreground"}
            >
              Annual (₹1,200/yr)
            </span>
          </div>
        </motion.div>

        <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
          {PRICING_PLANS.map((plan, idx) => {
            const price = annualBilling ? plan.annualPrice : plan.monthlyPrice;
            const unit =
              plan.name === "Starter"
                ? "for 7 days"
                : annualBilling
                  ? "/ year"
                  : "/ month";
            const href = plan.intervalQuery
              ? `/dashboard?upgrade=${annualBilling ? "year" : "month"}`
              : "/dashboard";

            return (
              <motion.div
                key={plan.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
              >
                <Card
                  className={`flex h-full flex-col justify-between ${
                    plan.highlighted
                      ? "border-emerald-500 shadow-lg ring-1 ring-emerald-500/40"
                      : ""
                  }`}
                >
                  <div>
                    <CardHeader className="space-y-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                        <Badge
                          variant={plan.highlighted ? "default" : "secondary"}
                          className={
                            plan.highlighted
                              ? "bg-emerald-600 text-white"
                              : ""
                          }
                        >
                          {plan.badge}
                        </Badge>
                      </div>
                      <CardDescription>{plan.description}</CardDescription>
                      <div className="pt-3">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={`${plan.name}-${price}`}
                            initial={{ opacity: 0, y: -6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-baseline gap-1.5"
                          >
                            <span className="text-4xl font-bold tracking-tight">
                              ₹{price.toLocaleString("en-IN")}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {unit}
                            </span>
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </CardHeader>
                    <Separator />
                    <CardContent className="pt-5">
                      <ul className="space-y-2.5 text-sm">
                        {plan.features.map((feat) => (
                          <li key={feat} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                            <span className="text-muted-foreground">{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </div>

                  <CardFooter className="pt-6">
                    <Button
                      className={`w-full gap-1.5 ${
                        plan.highlighted
                          ? "bg-emerald-600 text-white hover:bg-emerald-600/90"
                          : ""
                      }`}
                      variant={plan.highlighted ? "default" : "outline"}
                      nativeButton={false}
                      render={<Link href={href} />}
                    >
                      {plan.cta}
                      <ArrowRight className="size-3.5" />
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
