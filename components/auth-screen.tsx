"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Loader2, Lock, Mail, User } from "lucide-react";
import { SupportPreviewCard } from "@/components/support-preview-card";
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
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  extractApiError,
  loginUser,
  registerUser,
  type AuthUser,
} from "@/lib/api";

interface AuthScreenProps {
  onAuthenticated: (user: AuthUser) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPassword, setShowRegPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (next: "login" | "register") => {
    setMode(next);
    setError(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { user } = await loginUser({
        email: loginEmail,
        password: loginPassword,
      });
      onAuthenticated(user);
    } catch (err) {
      setError(extractApiError(err, "Unable to sign in."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const { user } = await registerUser({
        name: regName,
        email: regEmail,
        password: regPassword,
      });
      onAuthenticated(user);
    } catch (err) {
      setError(extractApiError(err, "Unable to create account."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-muted/25">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/autobuddy-logo.png"
              alt="AutoBuddy"
              width={32}
              height={32}
              className="size-8 rounded-lg object-contain"
            />
            <span className="font-heading text-sm font-bold tracking-tight sm:text-base">
              AutoBuddy
            </span>
          </Link>

          <Button
            variant="ghost"
            size="sm"
            className="gap-1.5 text-xs"
            nativeButton={false}
            render={<Link href="/" />}
          >
            <ArrowLeft className="size-3.5" />
            Back to Home
          </Button>
        </div>
      </header>

      <div className="grid min-h-[calc(100dvh-3.6rem)] lg:grid-cols-2">
        {/* Left 50% showcase panel on large screens */}
        <div className="relative hidden flex-col justify-center overflow-hidden border-r bg-muted/30 px-10 py-12 lg:flex xl:px-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_30%_20%,rgba(16,185,129,0.12),transparent)]" />
          <div className="relative mx-auto w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h2 className="font-heading text-2xl font-bold tracking-tight">
                Your 24/7 WhatsApp AI Assistant
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Link WhatsApp via QR code, upload PDFs or business docs, and
                reply to customers automatically in seconds.
              </p>
            </div>

            <SupportPreviewCard />

            <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-500" />
                7-day free trial
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-500" />
                Then ₹100/mo or ₹1,200/yr
              </span>
              <span className="flex items-center gap-1.5">
                <Check className="size-3.5 text-emerald-500" />
                Cancel anytime
              </span>
            </div>
          </div>
        </div>

        {/* Right 50% (100% on mobile/tablet) Auth Form */}
        <div className="flex flex-col items-center justify-center px-4 py-8">
          <div className="w-full max-w-[400px] space-y-6">
            <Card className="border-border shadow-xs">
            <CardHeader className="space-y-1 pb-4">
              <CardTitle className="text-lg font-semibold tracking-tight">
                {mode === "login" ? "Sign in" : "Create an account"}
              </CardTitle>
              <CardDescription className="text-xs">
                {mode === "login"
                  ? "Access your documents, WhatsApp link, and reply logs."
                  : "Set up an isolated workspace for your WhatsApp assistant."}
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4">
              <Tabs
                value={mode}
                onValueChange={(val) =>
                  switchMode(val === "register" ? "register" : "login")
                }
                className="space-y-4"
              >
                <TabsList className="grid h-9 w-full grid-cols-2">
                  <TabsTrigger value="login" className="text-xs">
                    Sign In
                  </TabsTrigger>
                  <TabsTrigger value="register" className="text-xs">
                    Register
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="mt-0">
                  <form onSubmit={handleLogin} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="login-email" className="text-xs">
                        Email
                      </Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                          id="login-email"
                          type="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          className="h-9 pl-9 text-sm"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="login-password" className="text-xs">
                        Password
                      </Label>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                          id="login-password"
                          type={showLoginPassword ? "text" : "password"}
                          autoComplete="current-password"
                          placeholder="••••••••"
                          className="h-9 pr-9 pl-9 text-sm"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          required
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowLoginPassword((prev) => !prev)
                          }
                          className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:text-foreground"
                          aria-label={
                            showLoginPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >
                          {showLoginPassword ? (
                            <EyeOff className="size-3.5" />
                          ) : (
                            <Eye className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-9 w-full gap-1.5"
                    >
                      {submitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <>
                          Continue
                          <ArrowRight className="size-3.5" />
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register" className="mt-0">
                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <div className="space-y-1.5">
                      <Label htmlFor="reg-name" className="text-xs">
                        Name
                      </Label>
                      <div className="relative">
                        <User className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                          id="reg-name"
                          type="text"
                          autoComplete="name"
                          placeholder="Alex Sharma"
                          className="h-9 pl-9 text-sm"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          required
                          minLength={2}
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reg-email" className="text-xs">
                        Email
                      </Label>
                      <div className="relative">
                        <Mail className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                          id="reg-email"
                          type="email"
                          autoComplete="email"
                          placeholder="name@company.com"
                          className="h-9 pl-9 text-sm"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="reg-password" className="text-xs">
                          Password
                        </Label>
                        <span className="text-[11px] text-muted-foreground">
                          6+ chars
                        </span>
                      </div>
                      <div className="relative">
                        <Lock className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                        <Input
                          id="reg-password"
                          type={showRegPassword ? "text" : "password"}
                          autoComplete="new-password"
                          placeholder="Create a password"
                          className="h-9 pr-9 pl-9 text-sm"
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                        <button
                          type="button"
                          onClick={() => setShowRegPassword((prev) => !prev)}
                          className="absolute top-2 right-2 rounded p-1 text-muted-foreground hover:text-foreground"
                          aria-label={
                            showRegPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showRegPassword ? (
                            <EyeOff className="size-3.5" />
                          ) : (
                            <Eye className="size-3.5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={submitting}
                      className="h-9 w-full gap-1.5"
                    >
                      {submitting ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <>
                          Create Account
                          <ArrowRight className="size-3.5" />
                        </>
                      )}
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>

              {error && (
                <div className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                  {error}
                </div>
              )}

              <Separator />

              <p className="text-center text-xs text-muted-foreground">
                {mode === "login" ? (
                  <>
                    New here?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("register")}
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      Create an account
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      type="button"
                      onClick={() => switchMode("login")}
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </CardContent>
          </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
