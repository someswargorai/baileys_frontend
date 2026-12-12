"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Ban,
  CheckCircle2,
  CreditCard,
  DollarSign,
  Loader2,
  LogOut,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  TrendingUp,
  UserCheck,
  Users,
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  banUserAccount,
  extractApiError,
  fetchSuperAdminOverview,
  unbanUserAccount,
  updateUserRoleAccount,
  type AuthUser,
  type SuperAdminOverview,
  type SuperAdminUser,
} from "@/lib/api";

interface SuperAdminDashboardProps {
  currentUser: AuthUser;
  onSignOut: () => void;
}

type CriticalAction =
  | { type: "ban"; target: SuperAdminUser }
  | { type: "unban"; target: SuperAdminUser }
  | { type: "role"; target: SuperAdminUser; nextRole: "user" | "super_admin" };

function formatMoney(cents: number, currency = "inr"): string {
  const amount = (cents || 0) / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
  }).format(amount);
}

export function SuperAdminDashboard({
  currentUser,
  onSignOut,
}: SuperAdminDashboardProps) {
  const [overview, setOverview] = useState<SuperAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pro" | "trial" | "expired" | "banned"
  >("all");

  const [pendingAction, setPendingAction] = useState<CriticalAction | null>(
    null
  );
  const [banReason, setBanReason] = useState("");
  const [submittingAction, setSubmittingAction] = useState(false);

  const loadOverview = useCallback(async (showToast = false) => {
    setLoading(true);
    try {
      const data = await fetchSuperAdminOverview();
      setOverview(data);
      if (showToast) {
        toast.success("Platform metrics refreshed");
      }
    } catch (err) {
      toast.error(extractApiError(err, "Failed to load super admin metrics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadOverview(false);
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOverview]);

  const filteredUsers = useMemo(() => {
    const users = overview?.users ?? [];
    const q = search.trim().toLowerCase();

    return users.filter((u) => {
      if (statusFilter === "pro" && !u.billing.isPaid) return false;
      if (statusFilter === "trial" && !u.billing.isInTrial) return false;
      if (statusFilter === "expired" && !u.billing.trialExpired) return false;
      if (statusFilter === "banned" && !u.isBanned) return false;

      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [overview?.users, search, statusFilter]);

  const openActionDialog = (action: CriticalAction) => {
    setBanReason("");
    setPendingAction(action);
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    setSubmittingAction(true);

    try {
      if (pendingAction.type === "ban") {
        await banUserAccount(
          pendingAction.target.id,
          banReason.trim() || "Violated platform terms"
        );
        toast.success(`${pendingAction.target.email} has been banned.`);
      } else if (pendingAction.type === "unban") {
        await unbanUserAccount(pendingAction.target.id);
        toast.success(`${pendingAction.target.email} has been unbanned.`);
      } else if (pendingAction.type === "role") {
        await updateUserRoleAccount(
          pendingAction.target.id,
          pendingAction.nextRole
        );
        toast.success(
          `Updated ${pendingAction.target.email} role to ${pendingAction.nextRole}.`
        );
      }

      setPendingAction(null);
      await loadOverview(false);
    } catch (err) {
      toast.error(extractApiError(err, "Action failed."));
    } finally {
      setSubmittingAction(false);
    }
  };

  const metrics = overview?.metrics;

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Shield className="size-4" />
            </div>
            <div className="min-w-0">
              <span className="truncate text-sm font-semibold tracking-tight">
                Super Admin Console
              </span>
            </div>
            <Badge className="hidden bg-emerald-600 text-[10px] text-white sm:inline-flex">
              {currentUser.email}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8 gap-1.5 text-xs"
              nativeButton={false}
              render={<Link href="/dashboard" />}
            >
              <ArrowLeft className="size-3.5" />
              <span className="hidden sm:inline">Workspace</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => void loadOverview(true)}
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
              onClick={onSignOut}
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 p-4 sm:p-6">
        {/* KPI Overview Cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Platform Earnings
              </CardTitle>
              <DollarSign className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? formatMoney(metrics.totalEarningsCents) : "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics
                  ? `${formatMoney(metrics.monthEarningsCents)} this month · ${metrics.paidOrdersCount} paid orders`
                  : "Loading earnings..."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Recurring Revenue (MRR)
              </CardTitle>
              <TrendingUp className="size-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? formatMoney(metrics.mrrCents) : "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics
                  ? `ARR: ${formatMoney(metrics.arrCents)} / yr`
                  : "Calculating MRR..."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Subscriptions
              </CardTitle>
              <CreditCard className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? metrics.activeProSubscriptions : "—"}
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  active Pro
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics
                  ? `${metrics.trialingUsers} in 7d trial · ${metrics.expiredUsers} expired`
                  : "Loading subscriptions..."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                Total Users
              </CardTitle>
              <Users className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metrics ? metrics.totalUsers : "—"}
              </div>
              <p className="mt-1 text-xs text-muted-foreground">
                {metrics
                  ? `${metrics.bannedUsers} banned · ${metrics.linkedWhatsAppSessions} WA linked`
                  : "Loading users..."}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Management Tabs */}
        <Tabs defaultValue="users" className="space-y-4">
          <TabsList className="grid w-full grid-cols-3 sm:inline-flex sm:w-auto">
            <TabsTrigger value="users" className="gap-1.5 text-xs">
              <Users className="size-3.5" />
              Users ({overview?.users.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="subscriptions" className="gap-1.5 text-xs">
              <CreditCard className="size-3.5" />
              Subscriptions ({overview?.subscriptions.length ?? 0})
            </TabsTrigger>
            <TabsTrigger value="payments" className="gap-1.5 text-xs">
              <DollarSign className="size-3.5" />
              Payments ({overview?.recentPayments.length ?? 0})
            </TabsTrigger>
          </TabsList>

          {/* Users Table */}
          <TabsContent value="users">
            <Card>
              <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <CardTitle className="text-base">User Management</CardTitle>
                  <CardDescription className="text-xs">
                    Inspect all accounts, trial/subscription status, roles, or
                    ban abusive users.
                  </CardDescription>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-2.5 left-2.5 size-3.5 text-muted-foreground" />
                    <Input
                      placeholder="Search name or email..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="h-8 w-full pl-8 text-xs sm:w-56"
                    />
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {(["all", "pro", "trial", "expired", "banned"] as const).map(
                      (f) => (
                        <Button
                          key={f}
                          variant={statusFilter === f ? "default" : "outline"}
                          size="xs"
                          onClick={() => setStatusFilter(f)}
                          className="capitalize"
                        >
                          {f}
                        </Button>
                      )
                    )}
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>User</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Plan / Trial</TableHead>
                        <TableHead>Usage</TableHead>
                        <TableHead>Joined</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loading && !overview ? (
                        <TableRow>
                          <TableCell colSpan={6} className="py-10 text-center">
                            <Loader2 className="mx-auto size-5 animate-spin text-muted-foreground" />
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="py-10 text-center text-xs text-muted-foreground"
                          >
                            No matching users found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((u) => {
                          const isSelf = u.id === currentUser.id;
                          return (
                            <TableRow
                              key={u.id}
                              className={u.isBanned ? "bg-destructive/5" : ""}
                            >
                              <TableCell>
                                <div className="flex flex-col">
                                  <div className="flex items-center gap-2 font-medium">
                                    <span>{u.name}</span>
                                    {u.isBanned && (
                                      <Badge
                                        variant="destructive"
                                        className="text-[10px]"
                                      >
                                        Banned
                                      </Badge>
                                    )}
                                  </div>
                                  <span className="text-xs text-muted-foreground">
                                    {u.email}
                                  </span>
                                  {u.isBanned && u.banReason && (
                                    <span className="mt-0.5 text-[11px] text-destructive">
                                      Reason: {u.banReason}
                                    </span>
                                  )}
                                </div>
                              </TableCell>

                              <TableCell>
                                <Badge
                                  variant={
                                    u.role === "super_admin"
                                      ? "default"
                                      : "secondary"
                                  }
                                  className={
                                    u.role === "super_admin"
                                      ? "bg-emerald-600 text-white"
                                      : ""
                                  }
                                >
                                  {u.role === "super_admin"
                                    ? "Super Admin"
                                    : "User"}
                                </Badge>
                              </TableCell>

                              <TableCell>
                                <div className="flex flex-col gap-0.5">
                                  <Badge
                                    variant={
                                      u.billing.isPaid
                                        ? "default"
                                        : u.billing.isInTrial
                                          ? "secondary"
                                          : "destructive"
                                    }
                                    className={`w-fit text-[10px] ${
                                      u.billing.isPaid
                                        ? "bg-emerald-600 text-white"
                                        : ""
                                    }`}
                                  >
                                    {u.billing.isPaid
                                      ? `Pro (${u.billing.billingInterval === "year" ? "₹1,200/yr" : "₹100/mo"})`
                                      : u.billing.isInTrial
                                        ? `Trial (${u.billing.trialDaysRemaining}d left)`
                                        : "Trial Expired"}
                                  </Badge>
                                  {u.billing.cancelAtPeriodEnd && (
                                    <span className="text-[10px] text-amber-600">
                                      Cancels at period end
                                    </span>
                                  )}
                                </div>
                              </TableCell>

                              <TableCell className="text-xs text-muted-foreground">
                                {u.docsCount} docs &middot; {u.chatCount} chats
                              </TableCell>

                              <TableCell className="text-xs text-muted-foreground">
                                {new Date(u.createdAt).toLocaleDateString()}
                              </TableCell>

                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {!isSelf && (
                                    <Button
                                      variant="outline"
                                      size="xs"
                                      onClick={() =>
                                        openActionDialog({
                                          type: "role",
                                          target: u,
                                          nextRole:
                                            u.role === "super_admin"
                                              ? "user"
                                              : "super_admin",
                                        })
                                      }
                                    >
                                      {u.role === "super_admin"
                                        ? "Demote"
                                        : "Make Admin"}
                                    </Button>
                                  )}

                                  {!isSelf &&
                                    u.role !== "super_admin" &&
                                    (u.isBanned ? (
                                      <Button
                                        variant="outline"
                                        size="xs"
                                        className="gap-1 text-emerald-600"
                                        onClick={() =>
                                          openActionDialog({
                                            type: "unban",
                                            target: u,
                                          })
                                        }
                                      >
                                        <UserCheck className="size-3" />
                                        Unban
                                      </Button>
                                    ) : (
                                      <Button
                                        variant="destructive"
                                        size="xs"
                                        className="gap-1"
                                        onClick={() =>
                                          openActionDialog({
                                            type: "ban",
                                            target: u,
                                          })
                                        }
                                      >
                                        <Ban className="size-3" />
                                        Ban
                                      </Button>
                                    ))}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Subscriptions Table */}
          <TabsContent value="subscriptions">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Polar Subscriptions</CardTitle>
                <CardDescription className="text-xs">
                  Active, canceled, and recurring Pro subscribers synced from
                  Polar webhooks.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Subscriber</TableHead>
                        <TableHead>Plan &amp; Interval</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Period End</TableHead>
                        <TableHead>Polar Sub ID</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(overview?.subscriptions.length ?? 0) === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="py-10 text-center text-xs text-muted-foreground"
                          >
                            No Polar subscriptions yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        overview?.subscriptions.map((sub) => (
                          <TableRow key={sub.id}>
                            <TableCell>
                              <div className="font-medium">{sub.name}</div>
                              <div className="text-xs text-muted-foreground">
                                {sub.email}
                              </div>
                            </TableCell>
                            <TableCell className="capitalize">
                              {sub.billing.plan} ({sub.billing.billingInterval ?? "month"})
                            </TableCell>
                            <TableCell className="font-mono text-xs">
                              {formatMoney(
                                sub.billing.amountCents ||
                                  (sub.billing.billingInterval === "year"
                                    ? 120000
                                    : 10000),
                                sub.billing.currency
                              )}
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  sub.billing.isPaid ? "default" : "secondary"
                                }
                                className={
                                  sub.billing.isPaid
                                    ? "bg-emerald-600 text-white"
                                    : ""
                                }
                              >
                                {sub.billing.status}
                                {sub.billing.cancelAtPeriodEnd
                                  ? " (cancels)"
                                  : ""}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {sub.billing.currentPeriodEnd
                                ? new Date(
                                    sub.billing.currentPeriodEnd
                                  ).toLocaleDateString()
                                : "—"}
                            </TableCell>
                            <TableCell className="font-mono text-[11px] text-muted-foreground">
                              {sub.billing.polarSubscriptionId ?? "—"}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Ledger */}
          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payment Ledger</CardTitle>
                <CardDescription className="text-xs">
                  Paid Polar orders recorded automatically by the{" "}
                  <code className="font-mono">order.paid</code> webhook.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Order ID</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Paid At</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {(overview?.recentPayments.length ?? 0) === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-10 text-center text-xs text-muted-foreground"
                          >
                            No Polar order payments recorded yet.
                          </TableCell>
                        </TableRow>
                      ) : (
                        overview?.recentPayments.map((order) => (
                          <TableRow key={order.id}>
                            <TableCell className="font-mono text-[11px]">
                              {order.polar_order_id}
                            </TableCell>
                            <TableCell>
                              <div className="font-medium">
                                {order.user_name ?? "Unknown"}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {order.user_email ?? "—"}
                              </div>
                            </TableCell>
                            <TableCell className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                              {formatMoney(order.amount_cents, order.currency)}
                            </TableCell>
                            <TableCell className="text-xs capitalize text-muted-foreground">
                              {order.billing_reason?.replace(/_/g, " ") ??
                                "subscription"}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {new Date(order.paid_at).toLocaleString()}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      {/* Critical Action Confirmation Dialog */}
      <Dialog
        open={Boolean(pendingAction)}
        onOpenChange={(open) => {
          if (!open && !submittingAction) {
            setPendingAction(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {pendingAction?.type === "ban" ? (
                <>
                  <ShieldAlert className="size-4 text-destructive" />
                  Ban User Account
                </>
              ) : pendingAction?.type === "unban" ? (
                <>
                  <CheckCircle2 className="size-4 text-emerald-600" />
                  Unban User Account
                </>
              ) : (
                <>
                  <Shield className="size-4 text-emerald-600" />
                  Confirm Role Change
                </>
              )}
            </DialogTitle>
            <DialogDescription>
              {pendingAction?.type === "ban" ? (
                <>
                  This will immediately block{" "}
                  <strong>{pendingAction.target.email}</strong> from signing
                  in, terminate their active WhatsApp session, and stop all AI
                  replies.
                </>
              ) : pendingAction?.type === "unban" ? (
                <>
                  Restore login and workspace access for{" "}
                  <strong>{pendingAction.target.email}</strong>?
                </>
              ) : pendingAction?.type === "role" ? (
                <>
                  Change <strong>{pendingAction.target.email}</strong>&apos;s
                  role to <strong>{pendingAction.nextRole}</strong>?
                </>
              ) : null}
            </DialogDescription>
          </DialogHeader>

          {pendingAction?.type === "ban" && (
            <div className="space-y-2 py-2">
              <Label htmlFor="ban-reason" className="text-xs">
                Ban Reason (shown to user)
              </Label>
              <Textarea
                id="ban-reason"
                rows={3}
                placeholder="e.g. Spamming WhatsApp messages or abuse of trial accounts"
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
              />
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setPendingAction(null)}
              disabled={submittingAction}
            >
              Cancel
            </Button>
            <Button
              variant={
                pendingAction?.type === "ban" ? "destructive" : "default"
              }
              className={
                pendingAction?.type !== "ban"
                  ? "bg-emerald-600 text-white hover:bg-emerald-600/90"
                  : ""
              }
              onClick={() => void handleConfirmAction()}
              disabled={submittingAction}
            >
              {submittingAction && (
                <Loader2 className="mr-1.5 size-3.5 animate-spin" />
              )}
              {pendingAction?.type === "ban"
                ? "Confirm Ban"
                : pendingAction?.type === "unban"
                  ? "Confirm Unban"
                  : "Confirm Change"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
