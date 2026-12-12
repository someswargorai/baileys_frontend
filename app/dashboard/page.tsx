"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  BookOpen,
  Bot,
  CreditCard,
  Loader2,
  LogOut,
  MessageSquareText,
  QrCode,
  RefreshCw,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { AuthScreen } from "@/components/auth-screen";
import { BillingPanel } from "@/components/billing-panel";
import { BotPlayground } from "@/components/bot-playground";
import { ChatLogsPanel } from "@/components/chat-logs-panel";
import { KnowledgeManager } from "@/components/knowledge-manager";
import { WhatsAppConnectCard } from "@/components/whatsapp-connect-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  checkBackendHealth,
  clearAuthToken,
  extractApiError,
  fetchBaileysStatus,
  fetchBillingStatus,
  fetchBotSettings,
  fetchChatLogs,
  fetchCurrentUser,
  fetchKnowledgeSources,
  generateQrSvg,
  getAuthToken,
  logoutBaileysSession,
  syncPolarBilling,
  type AuthUser,
  type BillingStatus,
  type BotSettings,
  type ChatLog,
  type HealthResponse,
  type KnowledgeSource,
} from "@/lib/api";

function extractBaileysInfo(data: unknown): {
  qr: string | null;
  status: string | null;
} {
  if (typeof data === "string" && data.trim().length > 0) {
    return { qr: data.trim(), status: null };
  }
  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const candidate = record.qr ?? record.qrCode ?? record.code;
    const qr =
      typeof candidate === "string" && candidate.trim().length > 0
        ? candidate.trim()
        : null;
    const status =
      typeof record.status === "string" ? record.status.trim() : null;
    return { qr, status };
  }
  return { qr: null, status: null };
}

export default function Home() {
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [billing, setBilling] = useState<BillingStatus | null>(null);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [qrError, setQrError] = useState<string | null>(null);
  const [waStatus, setWaStatus] = useState<string | null>(null);

  const [sources, setSources] = useState<KnowledgeSource[]>([]);
  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);

  const handleSignOut = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setBilling(null);
    setSources([]);
    setSettings(null);
    setChatLogs([]);
    setQrSvg(null);
    setWaStatus(null);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      handleSignOut();
    };
    const onBillingRequired = (event: Event) => {
      const custom = event as CustomEvent<BillingStatus | null>;
      if (custom.detail) {
        setBilling(custom.detail);
      }
    };
    window.addEventListener("auth:unauthorized", onUnauthorized);
    window.addEventListener("billing:required", onBillingRequired);
    return () => {
      window.removeEventListener("auth:unauthorized", onUnauthorized);
      window.removeEventListener("billing:required", onBillingRequired);
    };
  }, [handleSignOut]);

  useEffect(() => {
    const verifySession = async () => {
      const token = getAuthToken();
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const { user: currentUser, billing: currentBilling } =
          await fetchCurrentUser();
        setUser(currentUser);
        if (currentBilling) {
          setBilling(currentBilling);
        }
      } catch {
        clearAuthToken();
        setUser(null);
      } finally {
        setAuthChecking(false);
      }
    };
    void verifySession();
  }, []);

  const loadKnowledgeAndLogs = useCallback(async () => {
    const [sourcesRes, settingsRes, logsRes] = await Promise.allSettled([
      fetchKnowledgeSources(),
      fetchBotSettings(),
      fetchChatLogs(),
    ]);
    if (sourcesRes.status === "fulfilled") setSources(sourcesRes.value);
    if (settingsRes.status === "fulfilled") setSettings(settingsRes.value);
    if (logsRes.status === "fulfilled") setChatLogs(logsRes.value);
  }, []);

  const loadAll = useCallback(
    async (silent = false) => {
      if (!user) return;
      if (!silent) setLoading(true);
      setError(null);

      try {
        const [healthRes, billingRes] = await Promise.all([
          checkBackendHealth(),
          fetchBillingStatus(),
        ]);
        setHealth(healthRes);
        setBilling(billingRes);

        if (!billingRes.hasAccess) {
          setQrSvg(null);
          setWaStatus(null);
          return;
        }

        const baileysRes = await fetchBaileysStatus();

        const { qr: qrValue, status } = extractBaileysInfo(baileysRes.data);
        setWaStatus(status);

        if (qrValue) {
          try {
            const svg = await generateQrSvg(qrValue);
            setQrSvg(svg);
            setQrError(null);
          } catch (qrErr: unknown) {
            setQrSvg(null);
            setQrError(extractApiError(qrErr, "Failed to render QR code"));
          }
        } else {
          setQrSvg(null);
          setQrError(null);
        }

        await loadKnowledgeAndLogs();
      } catch (err: unknown) {
        setError(
          extractApiError(
            err,
            "Unable to reach baileys_backend on http://localhost:3001"
          )
        );
        setHealth(null);
        setWaStatus(null);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [loadKnowledgeAndLogs, user]
  );

  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get("checkout");
    const checkoutId = params.get("checkout_id");
    if (checkoutStatus === "success" || checkoutId) {
      void (async () => {
        try {
          const synced = await syncPolarBilling(checkoutId);
          setBilling(synced);
          if (synced.isPaid) {
            toast.success("Pro subscription activated!");
          }
        } catch {
          // ignore if checkout hasn't finalized yet
        } finally {
          window.history.replaceState({}, "", "/dashboard");
        }
      })();
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => {
      void loadAll();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadAll, user]);

  useEffect(() => {
    if (!user) return;
    const interval = setInterval(() => {
      void loadAll(true);
    }, waStatus === "open" ? 10000 : 3000);
    return () => clearInterval(interval);
  }, [loadAll, user, waStatus]);

  const handleDisconnectWhatsApp = async () => {
    await logoutBaileysSession();
    await loadAll();
  };

  if (authChecking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading workspace...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(authedUser) => setUser(authedUser)} />;
  }

  const isBackendOnline = Boolean(health && !error);
  const activeSources = sources.filter((s) => s.is_active).length;

  return (
    <div className="min-h-dvh bg-background text-foreground lg:h-dvh lg:overflow-hidden">
      <header className="sticky top-0 z-30 h-14 border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3">
          <Link
            href="/"
            className="flex min-w-0 items-center gap-2 transition-opacity hover:opacity-85 sm:gap-2.5"
          >
            <Image
              src="/autobuddy-logo.png"
              alt="AutoBuddy"
              width={32}
              height={32}
              className="size-8 shrink-0 rounded-lg object-contain"
            />
            <span className="truncate font-heading text-xs font-semibold tracking-tight sm:text-sm">
              AutoBuddy
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {error && (
              <div
                title={error}
                className="hidden items-center gap-1.5 rounded-md border border-destructive/40 bg-destructive/5 px-2 py-1 text-xs text-destructive lg:flex"
              >
                <AlertCircle className="size-3.5 shrink-0" />
                Backend error
              </div>
            )}

            <div className="hidden items-center gap-1.5 rounded-md border px-2 py-1 text-xs text-muted-foreground md:flex">
              <span
                className={`size-1.5 rounded-full ${
                  waStatus === "open" ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              {waStatus === "open" ? "WhatsApp linked" : "WhatsApp unlinked"}
            </div>

            <div className="hidden items-center gap-1.5 rounded-md border px-2 py-1 text-xs text-muted-foreground sm:flex">
              <span
                className={`size-1.5 rounded-full ${
                  isBackendOnline ? "bg-emerald-500" : "bg-destructive"
                }`}
              />
              {isBackendOnline ? "Online" : "Offline"}
            </div>

            {billing && (
              <Badge
                variant={
                  billing.isPaid
                    ? "default"
                    : billing.isInTrial
                      ? "secondary"
                      : "destructive"
                }
                className={
                  billing.isPaid
                    ? "shrink-0 bg-emerald-600 text-[10px] text-white sm:text-xs"
                    : "shrink-0 text-[10px] sm:text-xs"
                }
              >
                {billing.isPaid
                  ? "Pro"
                  : billing.isInTrial
                    ? `Trial · ${billing.trialDaysRemaining}d`
                    : "Expired"}
              </Badge>
            )}

            {user.role === "super_admin" && (
              <Button
                variant="outline"
                size="sm"
                className="h-8 gap-1.5 border-emerald-500/40 text-xs text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                nativeButton={false}
                render={<Link href="/super-admin" />}
              >
                <Shield className="size-3.5" />
                <span className="hidden sm:inline">Super Admin</span>
              </Button>
            )}

            <Badge
              variant="secondary"
              className="hidden gap-1.5 font-normal sm:inline-flex"
              title={user.email}
            >
              <UserIcon className="size-3" />
              {user.name}
            </Badge>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadAll()}
              disabled={loading}
              className="h-8 gap-1.5 text-xs"
            >
              <RefreshCw
                className={`size-3.5 ${loading ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      {billing && !billing.hasAccess ? (
        <ScrollArea className="h-[calc(100dvh-3.5rem)] w-full">
          <main className="mx-auto max-w-6xl p-4 sm:p-6">
            <BillingPanel
              billing={billing}
              locked
              onBillingUpdated={(updated) => setBilling(updated)}
            />
          </main>
        </ScrollArea>
      ) : (
        <Tabs
          defaultValue="knowledge"
          onValueChange={(val) => {
            if (val === "whatsapp") {
              void loadAll(true);
            }
          }}
          className="flex min-h-[calc(100dvh-3.5rem)] flex-col gap-0 lg:h-[calc(100dvh-3.5rem)]"
        >
          <div className="h-13 shrink-0 border-b bg-background px-2 sm:h-11 sm:px-6">
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4">
              <TabsList
                variant="line"
                className="grid h-11 w-full grid-cols-5 gap-0 p-0 sm:flex sm:h-9 sm:w-auto sm:gap-2"
              >
                <TabsTrigger
                  value="knowledge"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <BookOpen className="size-3.5 shrink-0" />
                  <span className="truncate">Docs</span>
                </TabsTrigger>
                <TabsTrigger
                  value="whatsapp"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <QrCode className="size-3.5 shrink-0" />
                  <span className="sm:hidden">QR</span>
                  <span className="hidden sm:inline">WhatsApp QR</span>
                </TabsTrigger>
                <TabsTrigger
                  value="bot"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <Bot className="size-3.5 shrink-0" />
                  <span className="sm:hidden">Bot</span>
                  <span className="hidden sm:inline">Assistant</span>
                </TabsTrigger>
                <TabsTrigger
                  value="logs"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <MessageSquareText className="size-3.5 shrink-0" />
                  <span className="truncate">Logs</span>
                </TabsTrigger>
                <TabsTrigger
                  value="billing"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <CreditCard className="size-3.5 shrink-0" />
                  <span className="truncate">Billing</span>
                </TabsTrigger>
              </TabsList>

              <div className="hidden items-center gap-3 text-xs text-muted-foreground sm:flex">
                <span>{activeSources} active docs</span>
                <span>&middot;</span>
                <span>
                  Auto-reply{" "}
                  {settings?.auto_reply_enabled ?? true ? "on" : "paused"}
                </span>
                <span>&middot;</span>
                <span>{chatLogs.length} replies</span>
              </div>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:h-[calc(100%-2.75rem)] lg:overflow-hidden">
            <TabsContent value="knowledge" className="mt-0 h-full">
              <KnowledgeManager
                sources={sources}
                onRefresh={loadKnowledgeAndLogs}
              />
            </TabsContent>

            <TabsContent value="whatsapp" className="mt-0 h-full">
              <WhatsAppConnectCard
                waStatus={waStatus}
                qrSvg={qrSvg}
                qrError={qrError}
                loading={loading}
                onDisconnect={handleDisconnectWhatsApp}
              />
            </TabsContent>

            <TabsContent value="bot" className="mt-0 h-full">
              <BotPlayground
                settings={settings}
                onSettingsUpdated={(updated) => setSettings(updated)}
              />
            </TabsContent>

            <TabsContent value="logs" className="mt-0 h-full">
              <ChatLogsPanel logs={chatLogs} />
            </TabsContent>

            <TabsContent value="billing" className="mt-0 lg:h-full">
              <ScrollArea className="w-full lg:h-full">
                <BillingPanel
                  billing={billing}
                  onBillingUpdated={(updated) => setBilling(updated)}
                />
              </ScrollArea>
            </TabsContent>
          </main>
        </Tabs>
      )}
    </div>
  );
}
