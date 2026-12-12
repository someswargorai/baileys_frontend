"use client";

import { useEffect, useRef } from "react";
import { MessageSquareText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import type { ChatLog } from "@/lib/api";

interface ChatLogsPanelProps {
  logs: ChatLog[];
  totalCount: number;
  loading?: boolean;
  hasMore: boolean;
  loadingMore: boolean;
  onLoadMore: () => Promise<void>;
}

function formatJid(jid: string): string {
  return jid.replace(/@s\.whatsapp\.net$/i, "").replace(/@lid$/i, "");
}

function ChatLogSkeleton() {
  return (
    <div className="space-y-2 rounded-lg border p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-3 w-32" />
      </div>

      <div className="space-y-1.5">
        <div className="rounded-md bg-muted/50 px-3 py-2">
          <Skeleton className="h-3.5 w-3/4" />
        </div>
        <div className="space-y-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-2/3" />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-4 w-20 rounded-full" />
        <Skeleton className="h-4 w-16 rounded-full" />
      </div>
    </div>
  );
}

export function ChatLogsPanel({
  logs,
  totalCount,
  loading = false,
  hasMore,
  loadingMore,
  onLoadMore,
}: ChatLogsPanelProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const scrollViewport = sentinel.closest(
      '[data-slot="scroll-area-viewport"]'
    ) as HTMLElement | null;
    const root =
      scrollViewport && scrollViewport.scrollHeight > scrollViewport.clientHeight
        ? scrollViewport
        : null;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingMore) {
          void onLoadMore();
        }
      },
      { root, rootMargin: "120px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, logs.length, onLoadMore]);

  const displayTotal = Math.max(totalCount, logs.length);

  return (
    <Card className="gap-0 py-0 lg:h-full lg:overflow-hidden">
      <CardHeader className="flex h-16 shrink-0 flex-row items-center justify-between border-b px-5 py-0">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquareText className="size-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">
              Conversation Logs
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Recent WhatsApp messages handled by your assistant.
          </CardDescription>
        </div>
        {loading && logs.length === 0 ? (
          <Skeleton className="h-5 w-10 rounded-full" />
        ) : (
          <Badge variant="secondary" className="font-mono text-[11px]">
            {displayTotal}
          </Badge>
        )}
      </CardHeader>

      <ScrollArea className="lg:h-[calc(100%-4rem)]">
        <CardContent className="p-5 h-full">
          {loading && logs.length === 0 ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <ChatLogSkeleton key={i} />
              ))}
            </div>
          ) : logs.length === 0 ? (
            <div className="rounded-lg border border-dashed py-16 text-center text-xs text-muted-foreground h-full flex items-center justify-center">
              No WhatsApp replies logged yet.
            </div>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="space-y-2 rounded-lg border p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-xs font-medium text-foreground">
                      +{formatJid(log.sender_jid)}
                    </span>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(log.created_at).toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    <div className="rounded-md bg-muted/50 px-3 py-2 text-xs">
                      <span className="font-medium text-muted-foreground">
                        Contact:{" "}
                      </span>
                      {log.user_message}
                    </div>
                    <div className="rounded-md border border-emerald-500/20 bg-emerald-500/5 px-3 py-2 text-xs leading-relaxed">
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        Reply:{" "}
                      </span>
                      {log.ai_reply}
                    </div>
                  </div>

                  {log.matched_source_titles?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] text-muted-foreground">
                        Sources:
                      </span>
                      {log.matched_source_titles.map((title, idx) => (
                        <Badge
                          key={`${log.id}-${idx}`}
                          variant="outline"
                          className="text-[10px]"
                        >
                          {title}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              {loadingMore && (
                <div className="space-y-3">
                  <ChatLogSkeleton />
                  <ChatLogSkeleton />
                </div>
              )}

              <div ref={sentinelRef} className="flex justify-center py-3">
                {loadingMore ? null : hasMore ? (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => void onLoadMore()}
                    className="text-xs text-muted-foreground"
                  >
                    Load more ({logs.length} of {displayTotal})
                  </Button>
                ) : (
                  <span className="text-[11px] text-muted-foreground">
                    Showing all {displayTotal} logs
                  </span>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
