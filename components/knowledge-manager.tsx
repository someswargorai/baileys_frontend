"use client";

import { useRef, useState } from "react";
import {
  AlignLeft,
  Database,
  FileText,
  Loader2,
  Plus,
  Trash2,
  Upload,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  addTextKnowledge,
  deleteKnowledgeSource,
  extractApiError,
  toggleKnowledgeSource,
  uploadPdfKnowledge,
  type KnowledgeSource,
} from "@/lib/api";

interface KnowledgeManagerProps {
  sources: KnowledgeSource[];
  onRefresh: () => Promise<void>;
}

export function KnowledgeManager({
  sources,
  onRefresh,
}: KnowledgeManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pdfTitle, setPdfTitle] = useState("");
  const [textTitle, setTextTitle] = useState("");
  const [textContent, setTextContent] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handlePdfUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await uploadPdfKnowledge(selectedFile, pdfTitle);
      setSelectedFile(null);
      setPdfTitle("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      setFeedback({
        type: "success",
        message: `Indexed "${created.title}" (${created.chunk_count} chunks).`,
      });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractApiError(err, "Failed to upload PDF."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleTextSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!textTitle.trim() || !textContent.trim()) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      const created = await addTextKnowledge({
        title: textTitle.trim(),
        content: textContent.trim(),
      });
      setTextTitle("");
      setTextContent("");
      setFeedback({
        type: "success",
        message: `Indexed "${created.title}" (${created.chunk_count} chunks).`,
      });
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractApiError(err, "Failed to save knowledge text."),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggle = async (source: KnowledgeSource, checked: boolean) => {
    setBusyId(source.id);
    setFeedback(null);
    try {
      await toggleKnowledgeSource(source.id, checked);
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractApiError(err, "Failed to update source status."),
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (source: KnowledgeSource) => {
    setBusyId(source.id);
    setFeedback(null);
    try {
      await deleteKnowledgeSource(source.id);
      await onRefresh();
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractApiError(err, "Failed to delete source."),
      });
    } finally {
      setBusyId(null);
    }
  };

  const activeCount = sources.filter((s) => s.is_active).length;

  return (
    <div className="grid h-full grid-cols-1 gap-4 lg:grid-cols-12">
      <Card className="h-[calc(50%-0.5rem)] gap-0 overflow-hidden py-0 lg:col-span-5 lg:h-full">
        <CardHeader className="flex h-16 shrink-0 flex-col justify-center border-b px-5 py-0">
          <div className="flex items-center gap-2">
            <Plus className="size-4 text-muted-foreground" />
            <CardTitle className="text-sm font-semibold">Add Source</CardTitle>
          </div>
          <CardDescription className="text-xs">
            Upload a PDF or paste text for semantic search.
          </CardDescription>
        </CardHeader>

        <ScrollArea className="h-[calc(100%-4rem)]">
          <CardContent className="p-5">
            <Tabs defaultValue="pdf" className="space-y-4">
              <TabsList className="grid h-9 w-full grid-cols-2">
                <TabsTrigger value="pdf" className="gap-1.5 text-xs">
                  <FileText className="size-3.5" />
                  PDF Document
                </TabsTrigger>
                <TabsTrigger value="text" className="gap-1.5 text-xs">
                  <AlignLeft className="size-3.5" />
                  Plain Text
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pdf" className="mt-0">
                <form onSubmit={handlePdfUpload} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="pdf-title" className="text-xs">
                      Title (optional)
                    </Label>
                    <Input
                      id="pdf-title"
                      className="h-9 text-sm"
                      placeholder="Product Catalog 2026"
                      value={pdfTitle}
                      onChange={(e) => setPdfTitle(e.target.value)}
                    />
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file && file.name.toLowerCase().endsWith(".pdf")) {
                        setSelectedFile(file);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed px-4 py-7 text-center transition-colors ${
                      isDragging
                        ? "border-emerald-500 bg-emerald-500/5"
                        : "border-border hover:border-foreground/30 hover:bg-muted/40"
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        setSelectedFile(file);
                      }}
                    />
                    <Upload className="size-4 text-muted-foreground" />
                    {selectedFile ? (
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-foreground">
                          {selectedFile.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {(selectedFile.size / 1024).toFixed(1)} KB &middot;
                          Click to replace
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-0.5">
                        <p className="text-xs font-medium text-foreground">
                          Drop PDF or click to browse
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          Up to 15 MB, selectable text
                        </p>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedFile || submitting}
                    className="h-9 w-full gap-2 text-xs"
                  >
                    {submitting ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Upload className="size-3.5" />
                    )}
                    {submitting ? "Indexing PDF..." : "Upload & Index"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="text" className="mt-0">
                <form onSubmit={handleTextSave} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="text-title" className="text-xs">
                      Title
                    </Label>
                    <Input
                      id="text-title"
                      className="h-9 text-sm"
                      placeholder="Hours, Pricing & Return Policy"
                      value={textTitle}
                      onChange={(e) => setTextTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="text-content" className="text-xs">
                        Content
                      </Label>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {textContent.length.toLocaleString()}
                      </span>
                    </div>
                    <Textarea
                      id="text-content"
                      rows={6}
                      className="min-h-32 resize-none text-sm"
                      placeholder="Paste FAQs, product details, pricing, or support rules..."
                      value={textContent}
                      onChange={(e) => setTextContent(e.target.value)}
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={
                      !textTitle.trim() || !textContent.trim() || submitting
                    }
                    className="h-9 w-full gap-2 text-xs"
                  >
                    {submitting ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      <Plus className="size-3.5" />
                    )}
                    {submitting ? "Indexing..." : "Save Knowledge"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>

            {feedback && (
              <div
                className={`mt-4 rounded-lg border px-3 py-2 text-xs ${
                  feedback.type === "success"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                }`}
              >
                {feedback.message}
              </div>
            )}
          </CardContent>
        </ScrollArea>
      </Card>

      <Card className="h-[calc(50%-0.5rem)] gap-0 overflow-hidden py-0 lg:col-span-7 lg:h-full">
        <CardHeader className="flex h-16 shrink-0 flex-row items-center justify-between border-b px-5 py-0">
          <div>
            <div className="flex items-center gap-2">
              <Database className="size-4 text-muted-foreground" />
              <CardTitle className="text-sm font-semibold">
                Indexed Documents
              </CardTitle>
            </div>
            <CardDescription className="text-xs">
              {activeCount} of {sources.length} sources active
            </CardDescription>
          </div>
          <Badge variant="secondary" className="font-mono text-[11px]">
            {sources.reduce((sum, s) => sum + s.chunk_count, 0)} chunks
          </Badge>
        </CardHeader>

        <ScrollArea className="h-[calc(100%-4rem)]">
          <CardContent className="p-5">
            {sources.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-14 text-center">
                <Database className="mb-2 size-6 text-muted-foreground/50" />
                <p className="text-sm font-medium">No sources yet</p>
                <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                  Upload a PDF or paste text on the left to build your
                  knowledge base.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sources.map((source) => (
                  <div
                    key={source.id}
                    className={`rounded-lg border p-3.5 transition-colors ${
                      source.is_active
                        ? "bg-card"
                        : "bg-muted/30 opacity-65"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {source.source_type === "pdf" ? (
                            <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                          ) : (
                            <AlignLeft className="size-3.5 shrink-0 text-muted-foreground" />
                          )}
                          <span className="truncate text-sm font-medium">
                            {source.title}
                          </span>
                          <Badge
                            variant="outline"
                            className="px-1.5 py-0 text-[10px] uppercase"
                          >
                            {source.source_type}
                          </Badge>
                          <span className="font-mono text-[11px] text-muted-foreground">
                            {source.chunk_count}c &middot;{" "}
                            {source.char_count.toLocaleString()} ch
                          </span>
                        </div>

                        {source.preview && (
                          <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                            {source.preview}
                            {source.char_count > 240 ? "..." : ""}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <Switch
                          checked={source.is_active}
                          disabled={busyId === source.id}
                          onCheckedChange={(checked) =>
                            void handleToggle(source, checked)
                          }
                          aria-label={`Toggle ${source.title}`}
                        />
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          disabled={busyId === source.id}
                          onClick={() => void handleDelete(source)}
                          className="text-muted-foreground hover:text-destructive"
                          aria-label={`Delete ${source.title}`}
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </ScrollArea>
      </Card>
    </div>
  );
}
