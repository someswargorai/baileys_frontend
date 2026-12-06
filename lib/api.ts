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
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url || "";
      if (!url.includes("/api/auth/login") && !url.includes("/api/auth/register")) {
        clearAuthToken();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("auth:unauthorized"));
        }
      }
    }
    return Promise.reject(error);
  }
);

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface AuthResponse {
  user: AuthUser;
  token: string;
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

export async function fetchCurrentUser(): Promise<AuthUser> {
  const response = await apiClient.get<{ user: AuthUser }>("/api/auth/me");
  return response.data.user;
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

export async function fetchKnowledgeSources(): Promise<KnowledgeSource[]> {
  const response = await apiClient.get<{ sources: KnowledgeSource[] }>(
    "/api/knowledge"
  );
  return response.data.sources;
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

export async function fetchChatLogs(): Promise<ChatLog[]> {
  const response = await apiClient.get<{ logs: ChatLog[] }>("/api/chats");
  return response.data.logs;
}

export async function testBotReply(message: string): Promise<TestReplyResult> {
  const response = await apiClient.post<TestReplyResult>("/api/test-reply", {
    message,
  });
  return response.data;
}
