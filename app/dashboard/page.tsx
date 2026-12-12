"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  BookOpen,
  Bot,
  CreditCard,
  KeyRound,
  Loader2,
  LogOut,
  MessageSquareText,
  QrCode,
  RefreshCw,
  Shield,
  User as UserIcon,
} from "lucide-react";
import { ApiKeysPanel } from "@/components/api-keys-panel";
import { AuthScreen } from "@/components/auth-screen";
import { BillingPanel } from "@/components/billing-panel";
import { BotPlayground } from "@/components/bot-playground";
import { ChatLogsPanel } from "@/components/chat-logs-panel";
import { KnowledgeManager } from "@/components/knowledge-manager";
import { WhatsAppConnectCard } from "@/components/whatsapp-connect-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  fetchUserApiKeys,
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
  type UserApiKeysStatus,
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
  const [sourcesTotal, setSourcesTotal] = useState(0);
  const [sourcesActiveCount, setSourcesActiveCount] = useState(0);
  const [sourcesTotalChunks, setSourcesTotalChunks] = useState(0);
  const [sourcesHasMore, setSourcesHasMore] = useState(false);
  const [loadingMoreSources, setLoadingMoreSources] = useState(false);
  const [initialDataLoading, setInitialDataLoading] = useState(true);

  const [settings, setSettings] = useState<BotSettings | null>(null);
  const [apiKeys, setApiKeys] = useState<UserApiKeysStatus | null>(null);

  const [chatLogs, setChatLogs] = useState<ChatLog[]>([]);
  const [logsTotal, setLogsTotal] = useState(0);
  const [logsHasMore, setLogsHasMore] = useState(false);
  const [loadingMoreLogs, setLoadingMoreLogs] = useState(false);

  const [activeTab, setActiveTab] = useState("knowledge");
  const [logoutOpen, setLogoutOpen] = useState(false);
  const lastQrRef = useRef<string | null>(null);

  const handleSignOut = useCallback(() => {
    clearAuthToken();
    setUser(null);
    setBilling(null);
    setSources([]);
    setSourcesTotal(0);
    setSourcesActiveCount(0);
    setSourcesTotalChunks(0);
    setSourcesHasMore(false);
    setSettings(null);
    setApiKeys(null);
    setChatLogs([]);
    setLogsTotal(0);
    setLogsHasMore(false);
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
    try {
      const [sourcesRes, settingsRes, logsRes, keysRes] =
        await Promise.allSettled([
          fetchKnowledgeSources({ limit: 10, offset: 0 }),
          fetchBotSettings(),
          fetchChatLogs({ limit: 10, offset: 0 }),
          fetchUserApiKeys(),
        ]);
      if (sourcesRes.status === "fulfilled") {
        setSources(sourcesRes.value.sources);
        setSourcesTotal(sourcesRes.value.total);
        setSourcesActiveCount(sourcesRes.value.activeCount);
        setSourcesTotalChunks(sourcesRes.value.totalChunks);
        setSourcesHasMore(sourcesRes.value.hasMore);
      }
      if (settingsRes.status === "fulfilled") {
        setSettings(settingsRes.value);
      }
      if (logsRes.status === "fulfilled") {
        setChatLogs(logsRes.value.logs);
        setLogsTotal(logsRes.value.total);
        setLogsHasMore(logsRes.value.hasMore);
      }
      if (keysRes.status === "fulfilled") {
        setApiKeys(keysRes.value);
      }
    } finally {
      setInitialDataLoading(false);
    }
  }, []);

  const loadMoreSources = useCallback(async () => {
    if (loadingMoreSources || !sourcesHasMore) return;
    setLoadingMoreSources(true);
    try {
      const res = await fetchKnowledgeSources({
        limit: 10,
        offset: sources.length,
      });
      setSources((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const next = res.sources.filter((item) => !seen.has(item.id));
        return [...prev, ...next];
      });
      setSourcesTotal(res.total);
      setSourcesActiveCount(res.activeCount);
      setSourcesTotalChunks(res.totalChunks);
      setSourcesHasMore(res.hasMore);
    } finally {
      setLoadingMoreSources(false);
    }
  }, [loadingMoreSources, sources.length, sourcesHasMore]);

  const loadMoreLogs = useCallback(async () => {
    if (loadingMoreLogs || !logsHasMore) return;
    setLoadingMoreLogs(true);
    try {
      const res = await fetchChatLogs({
        limit: 10,
        offset: chatLogs.length,
      });
      setChatLogs((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const next = res.logs.filter((item) => !seen.has(item.id));
        return [...prev, ...next];
      });
      setLogsTotal(res.total);
      setLogsHasMore(res.hasMore);
    } finally {
      setLoadingMoreLogs(false);
    }
  }, [chatLogs.length, loadingMoreLogs, logsHasMore]);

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

  const pollWhatsAppOnly = useCallback(async () => {
    if (!user || (billing && !billing.hasAccess)) return;
    try {
      const baileysRes = await fetchBaileysStatus();
      const { qr: qrValue, status } = extractBaileysInfo(baileysRes.data);
      setWaStatus(status);

      if (qrValue) {
        if (qrValue !== lastQrRef.current) {
          const svg = await generateQrSvg(qrValue);
          lastQrRef.current = qrValue;
          setQrSvg(svg);
          setQrError(null);
        }
      } else {
        lastQrRef.current = null;
        setQrSvg(null);
        setQrError(null);
      }
    } catch {
      // ignore transient poll errors
    }
  }, [billing, user]);

  useEffect(() => {
    if (!user || activeTab !== "whatsapp" || waStatus === "open") return;
    if (billing && !billing.hasAccess) return;

    const interval = setInterval(() => {
      void pollWhatsAppOnly();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeTab, billing, pollWhatsAppOnly, user, waStatus]);

  const handleDisconnectWhatsApp = async () => {
    await logoutBaileysSession();
    await loadAll();
  };

  if (authChecking) {
    return (
      <div className="relative flex h-dvh flex-col items-center justify-center overflow-hidden bg-background px-4">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.08),transparent_55%)]" />
        <div className="relative flex flex-col items-center gap-4 text-center">
          <div className="relative flex size-16 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 shadow-sm">
            <Image
              src="/autobuddy-logo.png"
              alt="AutoBuddy"
              width={40}
              height={40}
              priority
              className="size-10 rounded-xl object-contain"
            />
            <span className="absolute -right-1 -bottom-1 flex size-5 items-center justify-center rounded-full border bg-background shadow-xs">
              <Loader2 className="size-3 animate-spin text-emerald-600 dark:text-emerald-400" />
            </span>
          </div>
          <div className="space-y-1">
            <p className="font-heading text-base font-bold tracking-tight text-foreground">
              AutoBuddy
            </p>
            <p className="text-xs text-muted-foreground">
              Loading your WhatsApp workspace...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(authedUser) => setUser(authedUser)} />;
  }

  const isBackendOnline = Boolean(health && !error);
  const activeSources = Math.max(
    sourcesActiveCount,
    sources.filter((s) => s.is_active).length
  );
  const totalRepliesCount = Math.max(logsTotal, chatLogs.length);

  return (
    <div className="min-h-dvh bg-background text-foreground lg:h-dvh lg:overflow-hidden">
      <header className="sticky top-0 z-30 h-14 border-b bg-background/95 px-4 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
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
              <span className="truncate font-heading text-sm font-semibold tracking-tight">
                AutoBuddy
              </span>
            </Link>

            <div className="hidden items-center gap-2 border-l pl-3 text-[11px] font-medium text-muted-foreground md:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-2.5 py-0.5">
                <span
                  className={`size-1.5 rounded-full ${
                    waStatus === "open" ? "bg-emerald-500" : "bg-amber-500"
                  }`}
                />
                {waStatus === "open" ? "WhatsApp linked" : "WhatsApp unlinked"}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-2.5 py-0.5">
                <span
                  className={`size-1.5 rounded-full ${
                    isBackendOnline ? "bg-emerald-500" : "bg-destructive"
                  }`}
                />
                {isBackendOnline ? "Online" : "Offline"}
              </span>
            </div>
          </div>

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

            <div
              title={user.email}
              className="flex h-8 items-center gap-2 rounded-full border bg-muted/40 px-2.5 text-xs"
            >
              <UserIcon className="hidden size-3.5 text-muted-foreground sm:block" />
              <span className="hidden max-w-32 truncate font-medium sm:inline">
                {user.name}
              </span>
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
                      ? "h-5 bg-emerald-600 px-1.5 text-[10px] text-white"
                      : "h-5 px-1.5 text-[10px]"
                  }
                >
                  {billing.isPaid
                    ? "Pro"
                    : billing.isInTrial
                      ? `Trial · ${billing.trialDaysRemaining}d`
                      : "Expired"}
                </Badge>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => void loadAll()}
              disabled={loading}
              title="Refresh workspace"
              aria-label="Refresh workspace"
              className="text-muted-foreground hover:text-foreground"
            >
              <RefreshCw
                className={`size-4 ${loading ? "animate-spin" : ""}`}
              />
            </Button>

            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setLogoutOpen(true)}
              title="Sign out"
              aria-label="Sign out"
              className="text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-4" />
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
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val);
            if (val === "whatsapp") {
              void pollWhatsAppOnly();
            } else if (val === "logs") {
              void fetchChatLogs({ limit: 10, offset: 0 })
                .then((res) => {
                  setChatLogs(res.logs);
                  setLogsTotal(res.total);
                  setLogsHasMore(res.hasMore);
                })
                .catch(() => {});
            }
          }}
          className="flex min-h-[calc(100dvh-3.5rem)] flex-col gap-0 lg:h-[calc(100dvh-3.5rem)]"
        >
          <div className="h-13 shrink-0 border-b bg-background px-2 sm:h-11 sm:px-6">
            <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4">
              <TabsList
                variant="line"
                className="grid h-11 w-full grid-cols-6 gap-0 p-0 sm:flex sm:h-9 sm:w-auto sm:gap-2"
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
                  value="keys"
                  className="flex-col gap-0.5 px-1 py-1 text-[10px] after:bottom-[-3px]! sm:flex-row sm:gap-1.5 sm:px-2 sm:py-0.5 sm:text-xs sm:after:bottom-[-5px]!"
                >
                  <KeyRound className="size-3.5 shrink-0" />
                  <span className="sm:hidden">Keys</span>
                  <span className="hidden sm:inline">API Keys</span>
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
                <span>{totalRepliesCount} replies</span>
              </div>
            </div>
          </div>

          <main className="mx-auto w-full max-w-6xl p-4 sm:p-6 lg:h-[calc(100%-2.75rem)] lg:overflow-hidden">
            <TabsContent value="knowledge" className="mt-0 h-full">
              <KnowledgeManager
                sources={sources}
                totalCount={sourcesTotal}
                activeCount={sourcesActiveCount}
                totalChunks={sourcesTotalChunks}
                loading={initialDataLoading}
                hasMore={sourcesHasMore}
                loadingMore={loadingMoreSources}
                onLoadMore={loadMoreSources}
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

            <TabsContent value="keys" className="mt-0 lg:h-full">
              <ScrollArea className="w-full lg:h-full">
                <ApiKeysPanel
                  apiKeys={apiKeys}
                  isPro={Boolean(billing?.isPaid)}
                  onUpdated={(next) => setApiKeys(next)}
                  onUpgradeClick={() => setActiveTab("billing")}
                />
              </ScrollArea>
            </TabsContent>

            <TabsContent value="logs" className="mt-0 h-full">
              <ChatLogsPanel
                logs={chatLogs}
                totalCount={logsTotal}
                loading={initialDataLoading}
                hasMore={logsHasMore}
                loadingMore={loadingMoreLogs}
                onLoadMore={loadMoreLogs}
              />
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

      <Dialog open={logoutOpen} onOpenChange={setLogoutOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Sign out of AutoBuddy?</DialogTitle>
            <DialogDescription>
              You will be signed out of your workspace on this device. Your
              WhatsApp session and knowledge base will remain intact.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogoutOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setLogoutOpen(false);
                handleSignOut();
              }}
            >
              Sign out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
