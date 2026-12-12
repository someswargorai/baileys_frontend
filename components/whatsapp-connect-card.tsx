"use client";

import { useState } from "react";
import { CheckCircle2, LogOut, QrCode, RefreshCw, Smartphone } from "lucide-react";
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

interface WhatsAppConnectCardProps {
  waStatus: string | null;
  qrSvg: string | null;
  qrError: string | null;
  loading: boolean;
  onDisconnect: () => Promise<void>;
}

export function WhatsAppConnectCard({
  waStatus,
  qrSvg,
  qrError,
  loading,
  onDisconnect,
}: WhatsAppConnectCardProps) {
  const [disconnecting, setDisconnecting] = useState(false);

  const handleDisconnect = async () => {
    setDisconnecting(true);
    try {
      await onDisconnect();
    } finally {
      setDisconnecting(false);
    }
  };

  return (
    <Card className="gap-0 py-0 lg:h-full lg:overflow-hidden">
      <CardHeader className="flex min-h-16 shrink-0 flex-wrap items-center justify-between gap-3 border-b px-4 py-3 sm:px-5 sm:py-0">
        <div>
          <div className="flex items-center gap-2">
            <QrCode className="size-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">
              WhatsApp Session
            </CardTitle>
          </div>
          <CardDescription className="text-xs">
            Link your phone to enable automated replies.
          </CardDescription>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant={waStatus === "open" ? "default" : "secondary"}
            className={
              waStatus === "open"
                ? "bg-emerald-600 text-white hover:bg-emerald-600/90"
                : ""
            }
          >
            {waStatus === "open"
              ? "Connected"
              : qrSvg
                ? "Ready to Scan"
                : waStatus === "connecting"
                  ? "Connecting..."
                  : "Waiting for QR"}
          </Badge>
          {waStatus === "open" ? (
            <Button
              variant="outline"
              size="sm"
              disabled={disconnecting}
              onClick={() => void handleDisconnect()}
              className="h-7 gap-1.5 text-xs"
            >
              <LogOut className="size-3.5" />
              Unlink
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              disabled={disconnecting}
              onClick={() => void handleDisconnect()}
              className="h-7 gap-1.5 text-xs"
            >
              <RefreshCw
                className={`size-3.5 ${disconnecting ? "animate-spin" : ""}`}
              />
              New QR
            </Button>
          )}
        </div>
      </CardHeader>

      <ScrollArea className="lg:h-[calc(100%-4rem)]">
        <CardContent className="flex flex-col items-center justify-center gap-6 p-5 sm:flex-row sm:items-start sm:gap-8 sm:p-8">
          <div className="flex size-56 shrink-0 items-center justify-center rounded-xl border bg-white p-4">
            {waStatus === "open" ? (
              <div className="flex flex-col items-center gap-2 text-center text-emerald-600">
                <CheckCircle2 className="size-10" />
                <p className="text-sm font-medium">Session Active</p>
                <p className="text-xs text-muted-foreground">
                  Listening for incoming messages
                </p>
              </div>
            ) : qrSvg ? (
              <div
                className="size-full [&>svg]:size-full"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            ) : (
              <div className="flex flex-col items-center gap-2 text-center text-muted-foreground">
                <QrCode className="size-8 opacity-40" />
                <p className="text-xs">
                  {loading
                    ? "Fetching QR..."
                    : qrError
                      ? qrError
                      : "Waiting for QR code..."}
                </p>
              </div>
            )}
          </div>

          <div className="max-w-sm space-y-3 pt-2 text-sm text-muted-foreground">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
              <Smartphone className="size-3.5" />
              Linking steps
            </div>
            <ol className="list-inside list-decimal space-y-2 text-xs leading-relaxed">
              <li>Open WhatsApp on your phone.</li>
              <li>
                Go to <strong>Settings</strong> or <strong>Menu</strong> &rarr;{" "}
                <strong>Linked Devices</strong>.
              </li>
              <li>
                Tap <strong>Link a Device</strong> and scan the QR code.
              </li>
              <li>
                Incoming 1:1 messages will be answered using your active
                documents.
              </li>
            </ol>
          </div>
        </CardContent>
      </ScrollArea>
    </Card>
  );
}
