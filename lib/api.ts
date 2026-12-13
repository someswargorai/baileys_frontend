import axios from "axios";

const TOKEN_STORAGE_KEY = "baileys_auth_token";

export function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearAuthToken(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_STORAGE_KEY);
}

export const apiClient = axios.create({
  baseURL: "/",
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 401) {
        const url = error.config?.url || "";
        if (
          !url.includes("/api/auth/login") &&
          !url.includes("/api/auth/register")
        ) {
          clearAuthToken();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("auth:unauthorized"));
          }
        }
      } else if (
        error.response?.status === 402 &&
        typeof window !== "undefined"
      ) {
        window.dispatchEvent(
          new CustomEvent("billing:required", {
            detail: error.response.data?.billing ?? null,
          })
        );
      }
    }
    return Promise.reject(error);
  }
);

export interface BillingStatus {
  plan: "starter" | "pro";
  status: string;
  hasAccess: boolean;
  isPaid: boolean;
  isInTrial: boolean;
  trialExpired: boolean;
  trialEndsAt: string;
  trialDaysRemaining: number;
  billingInterval: "month" | "year" | null;
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  canManagePortal: boolean;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role?: "user" | "super_admin";
  is_banned?: boolean;
  ban_reason?: string | null;
  created_at: string;
}

export interface SuperAdminMetrics {
  totalUsers: number;
  bannedUsers: number;
  superAdmins: number;
  activeProSubscriptions: number;
  trialingUsers: number;
  expiredUsers: number;
  canceledAtPeriodEnd: number;
  mrrCents: number;
  arrCents: number;
  totalEarningsCents: number;
  monthEarningsCents: number;
  paidOrdersCount: number;
  linkedWhatsAppSessions: number;
}

export interface SuperAdminUser {
  id: string;
  name: string;
  email: string;
  role: "user" | "super_admin";
  isBanned: boolean;
  banReason: string | null;
  bannedAt: string | null;
  createdAt: string;
  docsCount: number;
  chatCount: number;
  billing: BillingStatus & {
    amountCents: number;
    currency: string;
    polarCustomerId: string | null;
    polarSubscriptionId: string | null;
  };
}

export interface SuperAdminPaymentOrder {
  id: string;
  polar_order_id: string;
  polar_subscription_id: string | null;
  amount_cents: number;
  currency: string;
  billing_reason: string | null;
  status: string;
  paid_at: string;
  user_name: string | null;
  user_email: string | null;
}

export interface SuperAdminOverview {
  metrics: SuperAdminMetrics;
  users: SuperAdminUser[];
  subscriptions: SuperAdminUser[];
  recentPayments: SuperAdminPaymentOrder[];
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
  billing?: BillingStatus;
}

export interface HealthResponse {
  status: string;
  raw: string;
}

export interface BaileysResponse {
  data: unknown;
  status: number;
}

export interface KnowledgeSource {
  id: string;
  title: string;
  source_type: "pdf" | "text";
  file_name: string | null;
  char_count: number;
  chunk_count: number;
  is_active: boolean;
  preview?: string;
  created_at: string;
  updated_at: string;
}

export interface BotSettings {
  user_id: string;
  bot_name: string;
  system_prompt: string;
  auto_reply_enabled: boolean;
  updated_at: string;
}

export interface UserApiKeysStatus {
  isPro: boolean;
  hasGeminiKey: boolean;
  geminiKeyPreview: string | null;
  hasGroqKey: boolean;
  groqKeyPreview: string | null;
}

export interface ChatLog {
  id: string;
  sender_jid: string;
  user_message: string;
  ai_reply: string;
  matched_source_titles: string[];
  created_at: string;
}

export interface TestReplyResult {
  reply: string;
  matchedSources: string[];
  autoReplyEnabled: boolean;
}

export interface PaginatedKnowledgeResponse {
  sources: KnowledgeSource[];
  total: number;
  activeCount: number;
  totalChunks: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
}

export interface PaginatedChatLogsResponse {
  logs: ChatLog[];
  total: number;
  limit: number;
  offset: number;
  hasMore: boolean;
  nextOffset: number | null;
}

export function extractApiError(err: unknown, fallback: string): string {
  if (axios.isAxiosError(err)) {
    const serverError = err.response?.data?.error;
    if (typeof serverError === "string" && serverError.trim()) {
      return serverError;
    }
    if (err.message) return err.message;
  }
  if (err instanceof Error) return err.message;
  return fallback;
}

export async function registerUser(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(
    "/api/auth/register",
    payload
  );
  setAuthToken(response.data.token);
  return response.data;
}

export async function loginUser(payload: {
  email: string;
  password: string;
}): Promise<AuthResponse> {
  const response = await apiClient.post<AuthResponse>(
    "/api/auth/login",
    payload
  );
  setAuthToken(response.data.token);
  return response.data;
}

export async function fetchCurrentUser(): Promise<{
  user: AuthUser;
  billing?: BillingStatus;
}> {
  const response = await apiClient.get<{
    user: AuthUser;
    billing?: BillingStatus;
  }>("/api/auth/me");
  return response.data;
}

export async function fetchBillingStatus(): Promise<BillingStatus> {
  const response = await apiClient.get<{ billing: BillingStatus }>(
    "/api/billing/status"
  );
  return response.data.billing;
}

export async function createPolarCheckout(
  interval: "month" | "year"
): Promise<{ id: string; url: string }> {
  const response = await apiClient.post<{ id: string; url: string }>(
    "/api/billing/checkout",
    { interval }
  );
  return response.data;
}

export async function createPolarPortalSession(): Promise<{ url: string }> {
  const response = await apiClient.post<{ url: string }>(
    "/api/billing/portal"
  );
  return response.data;
}

export async function syncPolarBilling(
  checkoutId?: string | null
): Promise<BillingStatus> {
  const response = await apiClient.post<{ billing: BillingStatus }>(
    "/api/billing/sync",
    checkoutId ? { checkoutId } : {}
  );
  return response.data.billing;
}

export async function fetchSuperAdminOverview(): Promise<SuperAdminOverview> {
  const response = await apiClient.get<SuperAdminOverview>(
    "/api/super-admin/overview"
  );
  return response.data;
}

export async function banUserAccount(
  userId: string,
  reason: string
): Promise<{ id: string; isBanned: boolean; banReason: string }> {
  const response = await apiClient.post<{
    id: string;
    isBanned: boolean;
    banReason: string;
  }>(`/api/super-admin/users/${userId}/ban`, { reason });
  return response.data;
}

export async function unbanUserAccount(
  userId: string
): Promise<{ id: string; isBanned: boolean }> {
  const response = await apiClient.post<{ id: string; isBanned: boolean }>(
    `/api/super-admin/users/${userId}/unban`
  );
  return response.data;
}

export async function updateUserRoleAccount(
  userId: string,
  role: "user" | "super_admin"
): Promise<{ id: string; role: "user" | "super_admin" }> {
  const response = await apiClient.patch<{
    id: string;
    role: "user" | "super_admin";
  }>(`/api/super-admin/users/${userId}/role`, { role });
  return response.data;
}

export async function checkBackendHealth(): Promise<HealthResponse> {
  const response = await apiClient.get<string>("/health", {
    responseType: "text",
  });
  return {
    status: "ok",
    raw:
      typeof response.data === "string"
        ? response.data
        : JSON.stringify(response.data),
  };
}

export async function fetchBaileysStatus(): Promise<BaileysResponse> {
  const response = await apiClient.get("/api/baileys");
  return {
    data: response.data,
    status: response.status,
  };
}

export async function logoutBaileysSession(): Promise<void> {
  await apiClient.post("/api/baileys/logout");
}

export async function generateQrSvg(value: string): Promise<string> {
  const response = await apiClient.post<{ svg: string }>("/qr", { value });
  return response.data.svg;
}

export async function fetchKnowledgeSources({
  limit = 10,
  offset = 0,
}: {
  limit?: number;
  offset?: number;
} = {}): Promise<PaginatedKnowledgeResponse> {
  const response = await apiClient.get<PaginatedKnowledgeResponse>(
    "/api/knowledge",
    { params: { limit, offset } }
  );
  return response.data;
}

export async function addTextKnowledge(payload: {
  title: string;
  content: string;
}): Promise<KnowledgeSource> {
  const response = await apiClient.post<{ source: KnowledgeSource }>(
    "/api/knowledge/text",
    payload
  );
  return response.data.source;
}

export async function uploadPdfKnowledge(
  file: File,
  title?: string
): Promise<KnowledgeSource> {
  const formData = new FormData();
  formData.append("file", file);
  if (title && title.trim()) {
    formData.append("title", title.trim());
  }

  const response = await apiClient.post<{ source: KnowledgeSource }>(
    "/api/knowledge/pdf",
    formData,
    {
      headers: {
        "Content-Type": undefined,
      },
    }
  );
  return response.data.source;
}

export async function toggleKnowledgeSource(
  id: string,
  is_active: boolean
): Promise<KnowledgeSource> {
  const response = await apiClient.patch<{ source: KnowledgeSource }>(
    `/api/knowledge/${id}`,
    { is_active }
  );
  return response.data.source;
}

export async function deleteKnowledgeSource(id: string): Promise<void> {
  await apiClient.delete(`/api/knowledge/${id}`);
}

export async function fetchBotSettings(): Promise<BotSettings> {
  const response = await apiClient.get<{ settings: BotSettings }>(
    "/api/settings"
  );
  return response.data.settings;
}

export async function updateBotSettings(payload: {
  bot_name?: string;
  system_prompt?: string;
  auto_reply_enabled?: boolean;
}): Promise<BotSettings> {
  const response = await apiClient.put<{ settings: BotSettings }>(
    "/api/settings",
    payload
  );
  return response.data.settings;
}

export async function fetchUserApiKeys(): Promise<UserApiKeysStatus> {
  const response = await apiClient.get<{ apiKeys: UserApiKeysStatus }>(
    "/api/settings/api-keys"
  );
  return response.data.apiKeys;
}

export async function saveUserApiKeys(payload: {
  geminiApiKey?: string;
  groqApiKey?: string;
}): Promise<UserApiKeysStatus> {
  const response = await apiClient.put<{ apiKeys: UserApiKeysStatus }>(
    "/api/settings/api-keys",
    payload
  );
  return response.data.apiKeys;
}

export async function fetchMcpApiKey(): Promise<string> {
  const response = await apiClient.get<{ apiKey: string }>("/api/mcp/key");
  return response.data.apiKey;
}

export async function regenerateMcpApiKey(): Promise<string> {
  const response = await apiClient.post<{ apiKey: string }>(
    "/api/mcp/key/regenerate"
  );
  return response.data.apiKey;
}

export async function fetchChatLogs({
  limit = 10,
  offset = 0,
}: {
  limit?: number;
  offset?: number;
} = {}): Promise<PaginatedChatLogsResponse> {
  const response = await apiClient.get<PaginatedChatLogsResponse>(
    "/api/chats",
    { params: { limit, offset } }
  );
  return response.data;
}

export async function testBotReply(message: string): Promise<TestReplyResult> {
  const response = await apiClient.post<TestReplyResult>("/api/test-reply", {
    message,
  });
  return response.data;
}
