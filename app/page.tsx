"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Bot,
  Loader2,
  LogOut,
  MessageSquare,
  MessageSquareText,
  QrCode,
  RefreshCw,
  User as UserIcon,
} from "lucide-react";
import { AuthScreen } from "@/components/auth-screen";
import { BotPlayground } from "@/components/bot-playground";
import { ChatLogsPanel } from "@/components/chat-logs-panel";
import { KnowledgeManager } from "@/components/knowledge-manager";
import { WhatsAppConnectCard } from "@/components/whatsapp-connect-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  checkBackendHealth,
  clearAuthToken,
  extractApiError,
  fetchBaileysStatus,
  fetchBotSettings,
  fetchChatLogs,
  fetchCurrentUser,
  fetchKnowledgeSources,
  generateQrSvg,
  getAuthToken,
  logoutBaileysSession,
  type AuthUser,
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
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [handleSignOut]);

  useEffect(() => {
    const verifySession = async () => {
      const token = getAuthToken();
      if (!token) {
        setAuthChecking(false);
        return;
      }
      try {
        const currentUser = await fetchCurrentUser();
        setUser(currentUser);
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
        const [healthRes, baileysRes] = await Promise.all([
          checkBackendHealth(),
          fetchBaileysStatus(),
        ]);
        setHealth(healthRes);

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
    <div className="h-dvh overflow-hidden bg-background text-foreground">
      <header className="h-14 border-b bg-background px-4 sm:px-6">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex size-8 items-center justify-center rounded-lg border bg-muted/40">
              <MessageSquare className="size-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <span className="text-sm font-semibold tracking-tight">
              WhatsApp Knowledge Bot
            </span>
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

      <Tabs
        defaultValue="knowledge"
        onValueChange={(val) => {
          if (val === "whatsapp") {
            void loadAll(true);
          }
        }}
        className="flex h-[calc(100dvh-3.5rem)] flex-col gap-0"
      >
        <div className="h-11 shrink-0 border-b bg-background px-4 sm:px-6">
          <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4">
            <TabsList variant="line" className="h-9 gap-2 p-0">
              <TabsTrigger value="knowledge" className="gap-1.5 px-2 text-xs">
                <BookOpen className="size-3.5" />
                Knowledge
              </TabsTrigger>
              <TabsTrigger value="whatsapp" className="gap-1.5 px-2 text-xs">
                <QrCode className="size-3.5" />
                WhatsApp QR
              </TabsTrigger>
              <TabsTrigger value="bot" className="gap-1.5 px-2 text-xs">
                <Bot className="size-3.5" />
                Assistant
              </TabsTrigger>
              <TabsTrigger value="logs" className="gap-1.5 px-2 text-xs">
                <MessageSquareText className="size-3.5" />
                Logs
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

        <main className="mx-auto h-[calc(100%-2.75rem)] w-full max-w-6xl overflow-hidden p-4 sm:p-6">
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
        </main>
      </Tabs>
    </div>
  );
}
