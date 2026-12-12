"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  Check,
  CreditCard,
  ExternalLink,
  Loader2,
  Lock,
  RefreshCw,
  Sparkles,
} from "lucide-react";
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
import {
  createPolarCheckout,
  createPolarPortalSession,
  extractApiError,
  syncPolarBilling,
  type BillingStatus,
} from "@/lib/api";

interface BillingPanelProps {
  billing: BillingStatus | null;
  locked?: boolean;
  onBillingUpdated?: (billing: BillingStatus) => void;
}

export function BillingPanel({
  billing,
  locked = false,
  onBillingUpdated,
}: BillingPanelProps) {
  const [checkoutInterval, setCheckoutInterval] = useState<
    "month" | "year" | null
  >(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSyncBilling = async () => {
    setSyncing(true);
    setError(null);
    try {
      const updated = await syncPolarBilling();
      onBillingUpdated?.(updated);
      if (updated.isPaid) {
        toast.success("Pro subscription synced from Polar!");
      } else {
        toast.info("Billing status checked with Polar.");
      }
    } catch (err) {
      const msg = extractApiError(err, "Failed to sync billing status.");
      setError(msg);
      toast.error(msg);
    } finally {
      setSyncing(false);
    }
  };

  const handleCheckout = async (interval: "month" | "year") => {
    setCheckoutInterval(interval);
    setError(null);
    try {
      const { url } = await createPolarCheckout(interval);
      if (url) {
        window.location.href = url;
      } else {
        setError("Polar did not return a checkout URL.");
      }
    } catch (err) {
      setError(extractApiError(err, "Failed to start Polar checkout."));
    } finally {
      setCheckoutInterval(null);
    }
  };

  const handleManagePortal = async () => {
    setPortalLoading(true);
    setError(null);
    try {
      const { url } = await createPolarPortalSession();
      if (url) {
        window.open(url, "_blank", "noopener,noreferrer");
      } else {
        setError("Polar did not return a customer portal URL.");
      }
    } catch (err) {
      setError(extractApiError(err, "Unable to open Polar billing portal."));
    } finally {
      setPortalLoading(false);
    }
  };

  const isPaid = Boolean(billing?.isPaid);
  const isInTrial = Boolean(billing?.isInTrial);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              {locked ? (
                <Lock className="size-4 text-amber-500" />
              ) : (
                <CreditCard className="size-4 text-emerald-500" />
              )}
              <CardTitle className="text-base">
                {locked
                  ? "Your 7-Day Free Trial Has Ended"
                  : "Plan & Polar Billing"}
              </CardTitle>
            </div>
            <CardDescription>
              {isPaid
                ? `You are on the Pro plan (${billing?.billingInterval === "year" ? "₹1,200/year" : "₹100/month"}).${
                    billing?.cancelAtPeriodEnd
                      ? " Canceled at period end."
                      : ""
                  }`
                : isInTrial
                  ? `Starter 7-day free trial active — ${billing?.trialDaysRemaining ?? 0} day(s) remaining${
                      billing?.trialEndsAt
                        ? ` (ends ${new Date(billing.trialEndsAt).toLocaleDateString()})`
                        : ""
                    }.`
                  : "Subscribe to Pro (₹100/month or ₹1,200/year) via Polar to restore WhatsApp automation and workspace access."}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Badge
              variant={isPaid ? "default" : isInTrial ? "secondary" : "destructive"}
              className={
                isPaid ? "bg-emerald-600 text-white" : ""
              }
            >
              {isPaid
                ? "Pro Active"
                : isInTrial
                  ? `${billing?.trialDaysRemaining}d Trial Left`
                  : "Trial Expired"}
            </Badge>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void handleSyncBilling()}
              disabled={syncing}
              className="gap-1.5"
            >
              <RefreshCw
                className={`size-3.5 ${syncing ? "animate-spin" : ""}`}
              />
              Sync Status
            </Button>

            {billing?.canManagePortal && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void handleManagePortal()}
                disabled={portalLoading}
                className="gap-1.5"
              >
                {portalLoading ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <ExternalLink className="size-3.5" />
                )}
                Manage Subscription
              </Button>
            )}
          </div>
        </CardHeader>

        {error && (
          <CardContent className="pt-0">
            <div className="rounded-md border border-destructive/40 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {error}
            </div>
          </CardContent>
        )}
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        <Card className="flex flex-col justify-between">
          <div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">Starter</CardTitle>
                <Badge variant="secondary">7-Day Trial</Badge>
              </div>
              <CardDescription>
                Included automatically for 7 days when you create an account.
              </CardDescription>
              <div className="pt-2 text-3xl font-bold">
                ₹0{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  for 7 days
                </span>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-2 pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Free built-in Gemini &amp; Groq AI chatbots
              </div>
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Full WhatsApp QR &amp; Knowledge Base access
              </div>
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Live Playground &amp; chat logs for 7 days
              </div>
            </CardContent>
          </div>
          <CardFooter>
            <Button variant="outline" className="w-full" disabled>
              {isInTrial
                ? `Active (${billing?.trialDaysRemaining}d left)`
                : isPaid
                  ? "Trial Completed"
                  : "Trial Expired"}
            </Button>
          </CardFooter>
        </Card>

        <Card className="flex flex-col justify-between border-emerald-500/60 ring-1 ring-emerald-500/30">
          <div>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-1.5 text-base">
                  <Sparkles className="size-4 text-emerald-500" />
                  Pro
                </CardTitle>
                <Badge className="bg-emerald-600 text-white">Polar Billing</Badge>
              </div>
              <CardDescription>
                Uninterrupted WhatsApp AI automation after your 7-day trial.
              </CardDescription>
              <div className="pt-2 text-3xl font-bold">
                ₹100{" "}
                <span className="text-xs font-normal text-muted-foreground">
                  / month &middot; or ₹1,200 / year
                </span>
              </div>
            </CardHeader>
            <Separator />
            <CardContent className="space-y-2 pt-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Configure your own Gemini &amp; Groq API keys
              </div>
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Faster replies &amp; higher rate limits
              </div>
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                24/7 automated WhatsApp RAG replies
              </div>
              <div className="flex items-center gap-2">
                <Check className="size-3.5 text-emerald-500" />
                Manage, update, or cancel anytime in Polar
              </div>
            </CardContent>
          </div>

          <CardFooter className="flex flex-col gap-2">
            {isPaid ? (
              <Button
                className="w-full gap-2 bg-emerald-600 text-white hover:bg-emerald-600/90"
                onClick={() => void handleManagePortal()}
                disabled={portalLoading}
              >
                {portalLoading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ExternalLink className="size-4" />
                )}
                Manage Subscription in Polar
              </Button>
            ) : (
              <div className="grid w-full grid-cols-2 gap-2">
                <Button
                  className="bg-emerald-600 text-white hover:bg-emerald-600/90"
                  onClick={() => void handleCheckout("month")}
                  disabled={checkoutInterval !== null}
                >
                  {checkoutInterval === "month" && (
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  )}
                  Subscribe ₹100/mo
                </Button>
                <Button
                  variant="outline"
                  onClick={() => void handleCheckout("year")}
                  disabled={checkoutInterval !== null}
                >
                  {checkoutInterval === "year" && (
                    <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                  )}
                  Subscribe ₹1,200/yr
                </Button>
              </div>
            )}
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
