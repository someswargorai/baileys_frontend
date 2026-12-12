"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, ShieldAlert } from "lucide-react";
import { AuthScreen } from "@/components/auth-screen";
import { SuperAdminDashboard } from "@/components/super-admin-dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  clearAuthToken,
  fetchCurrentUser,
  getAuthToken,
  type AuthUser,
} from "@/lib/api";

export default function SuperAdminPage() {
  const [checking, setChecking] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);

  const handleSignOut = useCallback(() => {
    clearAuthToken();
    setUser(null);
  }, []);

  useEffect(() => {
    const onUnauthorized = () => handleSignOut();
    window.addEventListener("auth:unauthorized", onUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", onUnauthorized);
  }, [handleSignOut]);

  useEffect(() => {
    const verify = async () => {
      const token = getAuthToken();
      if (!token) {
        setChecking(false);
        return;
      }
      try {
        const { user: currentUser } = await fetchCurrentUser();
        setUser(currentUser);
      } catch {
        clearAuthToken();
        setUser(null);
      } finally {
        setChecking(false);
      }
    };
    void verify();
  }, []);

  if (checking) {
    return (
      <div className="flex h-dvh items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Verifying super admin access...
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(authedUser) => setUser(authedUser)} />;
  }

  if (user.role !== "super_admin") {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-muted/20 p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="mx-auto mb-2 flex size-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <ShieldAlert className="size-5" />
            </div>
            <CardTitle>Super Admin Access Required</CardTitle>
            <CardDescription>
              Signed in as <strong>{user.email}</strong>. This account does not
              have <code className="font-mono">super_admin</code> privileges.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard" />}
              className="gap-1.5"
            >
              <ArrowLeft className="size-4" />
              Back to Workspace
            </Button>
            <Button variant="ghost" onClick={handleSignOut}>
              Sign Out
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <SuperAdminDashboard currentUser={user} onSignOut={handleSignOut} />
  );
}
