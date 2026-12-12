"use client";

import { useEffect, useState } from "react";
import { Bot, Loader2, Save, Send, SlidersHorizontal } from "lucide-react";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  extractApiError,
  testBotReply,
  updateBotSettings,
  type BotSettings,
  type TestReplyResult,
} from "@/lib/api";

interface BotPlaygroundProps {
  settings: BotSettings | null;
  onSettingsUpdated: (settings: BotSettings) => void;
}

export function BotPlayground({
  settings,
  onSettingsUpdated,
}: BotPlaygroundProps) {
  const [botName, setBotName] = useState(settings?.bot_name ?? "");
  const [systemPrompt, setSystemPrompt] = useState(
    settings?.system_prompt ?? ""
  );
  const [autoReply, setAutoReply] = useState(
    settings?.auto_reply_enabled ?? true
  );
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [testQuestion, setTestQuestion] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<TestReplyResult | null>(null);
  const [testError, setTestError] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setBotName(settings.bot_name);
      setSystemPrompt(settings.system_prompt);
      setAutoReply(settings.auto_reply_enabled);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    try {
      const updated = await updateBotSettings({
        bot_name: botName,
        system_prompt: systemPrompt,
        auto_reply_enabled: autoReply,
      });
      onSettingsUpdated(updated);
      setSaveMessage("Saved");
    } catch (err) {
      setSaveMessage(extractApiError(err, "Failed to save settings."));
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testQuestion.trim()) return;

    setTesting(true);
    setTestError(null);
    try {
      const result = await testBotReply(testQuestion.trim());
      setTestResult(result);
    } catch (err) {
      setTestError(extractApiError(err, "Failed to test AI reply."));
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:h-full lg:grid-cols-12">
      <Card className="gap-0 py-0 lg:col-span-6 lg:h-full lg:overflow-hidden">
        <CardHeader className="flex h-16 shrink-0 flex-row items-center justify-between gap-3 border-b px-5 py-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">
                Assistant Settings
              </CardTitle>
            </div>
            <CardDescription className="text-xs leading-none">
              Configure name, instructions, and automatic replies.
            </CardDescription>
          </div>
        </CardHeader>

        <ScrollArea className="lg:h-[calc(100%-4rem)]">
          <CardContent className="p-5">
            <form onSubmit={handleSave} className="space-y-4">
              <div className="flex items-center justify-between rounded-lg border px-3.5 py-3">
                <div className="space-y-0.5">
                  <p className="text-xs font-medium">Auto-Reply</p>
                  <p className="text-[11px] text-muted-foreground">
                    Respond automatically to incoming WhatsApp messages
                  </p>
                </div>
                <Switch
                  checked={autoReply}
                  onCheckedChange={setAutoReply}
                  aria-label="Toggle WhatsApp auto-reply"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="bot-name" className="text-xs">
                  Assistant Name
                </Label>
                <Input
                  id="bot-name"
                  className="h-9 text-sm"
                  value={botName}
                  onChange={(e) => setBotName(e.target.value)}
                  placeholder="WhatsApp AI Assistant"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="system-prompt" className="text-xs">
                  System Instructions
                </Label>
                <Textarea
                  id="system-prompt"
                  rows={6}
                  className="min-h-32 resize-none text-sm"
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                  placeholder="Tone, rules, and fallback behavior..."
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {saveMessage ?? ""}
                </span>
                <Button
                  type="submit"
                  disabled={saving}
                  className="h-9 gap-1.5 text-xs"
                >
                  {saving ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Save className="size-3.5" />
                  )}
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </ScrollArea>
      </Card>

      <Card className="gap-0 py-0 lg:col-span-6 lg:h-full lg:overflow-hidden">
        <CardHeader className="flex h-16 shrink-0 flex-row items-center justify-between gap-3 border-b px-5 py-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Bot className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">
                Test Retrieval &amp; Reply
              </CardTitle>
            </div>
            <CardDescription className="text-xs leading-none">
              Preview answers against your 768-dim vector knowledge base.
            </CardDescription>
          </div>
        </CardHeader>

        <div className="flex h-15 shrink-0 items-center border-b px-5">
          <form onSubmit={handleTest} className="flex w-full gap-2">
            <Input
              className="h-9 text-sm"
              placeholder="Ask a question a contact might send..."
              value={testQuestion}
              onChange={(e) => setTestQuestion(e.target.value)}
            />
            <Button
              type="submit"
              disabled={!testQuestion.trim() || testing}
              className="h-9 gap-1.5 text-xs"
            >
              {testing ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              Ask
            </Button>
          </form>
        </div>

        <ScrollArea className="lg:h-[calc(100%-7.75rem)]">
          <CardContent className="p-5 h-full">
            {testError && (
              <div className="mb-3 rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive">
                {testError}
              </div>
            )}

            {testResult ? (
              <div className="space-y-3 rounded-lg border bg-muted/25 p-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-muted-foreground">
                    Sources:
                  </span>
                  {testResult.matchedSources.length > 0 ? (
                    testResult.matchedSources.map((title) => (
                      <Badge
                        key={title}
                        variant="secondary"
                        className="text-[10px]"
                      >
                        {title}
                      </Badge>
                    ))
                  ) : (
                    <Badge variant="outline" className="text-[10px]">
                      None
                    </Badge>
                  )}
                </div>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">
                  {testResult.reply}
                </p>
              </div>
            ) : (
              <div className="rounded-lg border border-dashed py-14 text-center text-xs text-muted-foreground h-full flex items-center justify-center">
                Send a test prompt above to inspect the generated reply and
                matched documents.
              </div>
            )}
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
