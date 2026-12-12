"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  extractApiError,
  saveUserApiKeys,
  type UserApiKeysStatus,
} from "@/lib/api";

interface ApiKeysPanelProps {
  apiKeys: UserApiKeysStatus | null;
  isPro: boolean;
  onUpdated: (next: UserApiKeysStatus) => void;
  onUpgradeClick: () => void;
}

export function ApiKeysPanel({
  apiKeys,
  isPro,
  onUpdated,
  onUpgradeClick,
}: ApiKeysPanelProps) {
  const [geminiKey, setGeminiKey] = useState("");
  const [groqKey, setGroqKey] = useState("");
  const [showGemini, setShowGemini] = useState(false);
  const [showGroq, setShowGroq] = useState(false);
  const [saving, setSaving] = useState(false);

  const locked = !isPro;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (locked) return;
    if (!geminiKey.trim() && !groqKey.trim()) {
      toast.info("Enter a Gemini or Groq API key to save.");
      return;
    }

    setSaving(true);
    try {
      const updated = await saveUserApiKeys({
        ...(geminiKey.trim() ? { geminiApiKey: geminiKey.trim() } : {}),
        ...(groqKey.trim() ? { groqApiKey: groqKey.trim() } : {}),
      });
      onUpdated(updated);
      setGeminiKey("");
      setGroqKey("");
      toast.success("Your custom AI API keys have been saved.");
    } catch (err) {
      toast.error(extractApiError(err, "Failed to save API keys."));
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async (provider: "gemini" | "groq") => {
    if (locked) return;
    setSaving(true);
    try {
      const updated = await saveUserApiKeys(
        provider === "gemini" ? { geminiApiKey: "" } : { groqApiKey: "" }
      );
      onUpdated(updated);
      toast.success(
        `Removed custom ${provider === "gemini" ? "Gemini" : "Groq"} key. Reverted to platform default.`
      );
    } catch (err) {
      toast.error(extractApiError(err, "Failed to clear key."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-3 border-b">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <KeyRound className="size-4 text-emerald-500" />
              <CardTitle className="text-base">
                Custom Gemini &amp; Groq API Keys
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              {locked
                ? "Starter accounts use AutoBuddy's free shared Gemini & Groq AI chatbots."
                : "Your saved keys are encrypted in NeonDB and used for all your embeddings and WhatsApp AI replies."}
            </CardDescription>
          </div>
          <Badge
            variant={isPro ? "default" : "secondary"}
            className={isPro ? "bg-emerald-600 text-white" : "gap-1"}
          >
            {isPro ? (
              <>
                <Sparkles className="size-3" />
                Pro Unlocked
              </>
            ) : (
              <>
                <Lock className="size-3" />
                Pro Only
              </>
            )}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-5 pt-5">
          {locked && (
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <Lock className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400" />
                <div className="space-y-0.5">
                  <p className="text-xs font-semibold text-foreground">
                    Custom API Keys are locked on the Free / Trial plan
                  </p>
                  <p className="text-xs text-muted-foreground">
                    You&apos;re currently running on AutoBuddy&apos;s free
                    Gemini &amp; Groq keys. Upgrade to Pro (₹100/month or
                    ₹1,200/year) to plug in your own API keys for faster,
                    dedicated AI responses.
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                onClick={onUpgradeClick}
                className="shrink-0 gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-600/90"
              >
                Upgrade to Pro
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            {/* Gemini Key */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="gemini-api-key" className="text-xs">
                  Gemini API Key (Vector Embeddings &amp; Knowledge Search)
                </Label>
                {apiKeys?.hasGeminiKey && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Saved: {apiKeys.geminiKeyPreview}
                    </Badge>
                    {isPro && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => void handleClearKey("gemini")}
                        className="h-5 px-1.5 text-[11px] text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="mr-1 size-3" />
                        Reset
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="relative">
                <Input
                  id="gemini-api-key"
                  type={showGemini ? "text" : "password"}
                  disabled={locked || saving}
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder={
                    locked
                      ? "Locked on Free plan — upgrade to Pro to configure"
                      : apiKeys?.hasGeminiKey
                        ? `Current: ${apiKeys.geminiKeyPreview} (enter new key to replace)`
                        : "AIzaSy..."
                  }
                  className="h-9 pr-9 font-mono text-xs"
                />
                {!locked && (
                  <button
                    type="button"
                    onClick={() => setShowGemini((v) => !v)}
                    className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                    aria-label={showGemini ? "Hide Gemini key" : "Show Gemini key"}
                  >
                    {showGemini ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            {/* Groq Key */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="groq-api-key" className="text-xs">
                  Groq API Key (Fast WhatsApp AI Chat Replies)
                </Label>
                {apiKeys?.hasGroqKey && (
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono text-[10px]">
                      Saved: {apiKeys.groqKeyPreview}
                    </Badge>
                    {isPro && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="xs"
                        disabled={saving}
                        onClick={() => void handleClearKey("groq")}
                        className="h-5 px-1.5 text-[11px] text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="mr-1 size-3" />
                        Reset
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <div className="relative">
                <Input
                  id="groq-api-key"
                  type={showGroq ? "text" : "password"}
                  disabled={locked || saving}
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  placeholder={
                    locked
                      ? "Locked on Free plan — upgrade to Pro to configure"
                      : apiKeys?.hasGroqKey
                        ? `Current: ${apiKeys.groqKeyPreview} (enter new key to replace)`
                        : "gsk_..."
                  }
                  className="h-9 pr-9 font-mono text-xs"
                />
                {!locked && (
                  <button
                    type="button"
                    onClick={() => setShowGroq((v) => !v)}
                    className="absolute top-2.5 right-2.5 text-muted-foreground hover:text-foreground"
                    aria-label={showGroq ? "Hide Groq key" : "Show Groq key"}
                  >
                    {showGroq ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-[11px] text-muted-foreground">
                {locked
                  ? "Upgrade to Pro to unlock saving custom keys."
                  : "Leave either field blank to keep using your current or default key."}
              </p>
              <Button
                type="submit"
                disabled={locked || saving || (!geminiKey.trim() && !groqKey.trim())}
                className="h-9 gap-1.5 bg-emerald-600 text-xs text-white hover:bg-emerald-600/90"
              >
                {saving ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : locked ? (
                  <Lock className="size-3.5" />
                ) : (
                  <Save className="size-3.5" />
                )}
                {locked ? "Locked (Pro Only)" : "Save API Keys"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
