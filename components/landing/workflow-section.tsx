"use client";

import { motion } from "motion/react";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { WORKFLOW_STEPS } from "./landing-data";

export function WorkflowSection() {
  return (
    <section id="how-it-works" className="border-t py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl space-y-3 text-center"
        >
          <Badge variant="outline">Workflow</Badge>
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            From QR scan to live AI replies in 3 steps
          </h2>
          <p className="text-sm text-muted-foreground sm:text-base">
            No webhooks to configure, no complex flow builders—just connect,
            upload, and automate.
          </p>
        </motion.div>

        <Tabs defaultValue="connect" className="mt-12">
          <div className="flex justify-center">
            <TabsList className="grid w-full max-w-xl grid-cols-3">
              {WORKFLOW_STEPS.map((item) => (
                <TabsTrigger key={item.id} value={item.id} className="gap-1.5">
                  <span className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                    {item.step}
                  </span>
                  <span className="truncate">{item.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </div>

          {WORKFLOW_STEPS.map((item) => (
            <TabsContent key={item.id} value={item.id} className="mt-8">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="overflow-hidden">
                  <div className="grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-12">
                    <div className="space-y-4 lg:col-span-7">
                      <Badge className="bg-emerald-600 text-white">
                        Step {item.step}
                      </Badge>
                      <h3 className="text-2xl font-bold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                        {item.description}
                      </p>
                      <ul className="space-y-2 pt-1 text-sm">
                        {item.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-center gap-2.5">
                            <Check className="size-4 shrink-0 text-emerald-500" />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-5">
                      <div className="space-y-3 rounded-xl border bg-muted/35 p-5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold">
                            {item.previewTitle}
                          </span>
                          <Badge
                            variant="secondary"
                            className="text-[11px] text-emerald-600 dark:text-emerald-400"
                          >
                            {item.previewBadge}
                          </Badge>
                        </div>
                        <Separator />
                        <p className="font-mono text-xs leading-relaxed text-muted-foreground">
                          {item.previewText}
                        </p>
                      </div>
                    </div>
                  </div>
                </Card>
              </motion.div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  );
}
