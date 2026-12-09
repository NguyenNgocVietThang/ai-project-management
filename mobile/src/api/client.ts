import { create, isAxiosError, type InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";
import { useSyncExternalStore } from "react";
import { z } from "zod";
import type { components } from "./generated";

type Tokens = components["schemas"]["MobileTokenResponse"];
type Config = components["schemas"]["AppConfigResponse"];
type Request = InternalAxiosRequestConfig & {
  sessionId?: number;
  tokenVersion?: number;
  retried?: boolean;
};

const options = {
  timeout: 20_000,
  headers: { "X-Client": "android" },
};
const auth = create(options);
export const api = create(options);
const apiUrl = z.string().url().pipe(z.string().refine(value => {
  const url = new URL(value);
  return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password
    && !url.search && !url.hash && url.pathname.replace(/\/$/, "").endsWith("/api/v1");
}));

export class ApiConfigurationError extends Error {
  constructor() {
    super("Hãy cấu hình EXPO_PUBLIC_API_URL bằng địa chỉ HTTP(S) kết thúc bằng /api/v1.");
    this.name = "ApiConfigurationError";
  }
}

function configure(config: InternalAxiosRequestConfig) {
  const result = apiUrl.safeParse(process.env.EXPO_PUBLIC_API_URL);
  if (!result.success) {
    throw new ApiConfigurationError();
  }
  config.baseURL = result.data;
  return config;
}

auth.interceptors.request.use(configure);
api.interceptors.request.use(configure);
const key = "auth.refresh_token";
const listeners = new Set<() => void>();
let access: string | null = null;
let sessionId = 0;
let version = 0;
let pending: { id: number; promise: Promise<boolean> } | undefined;
let logoutPending: Promise<void> | undefined;
let storageQueue: Promise<void> = Promise.resolve();

// Tuần tự hóa thao tác với SecureStore để lần ghi cũ không ghi đè phiên mới.
function inStorage<T>(operation: () => Promise<T>): Promise<T> {
  const result = storageQueue.then(operation);
  storageQueue = result.then(() => {}, () => {});
  return result;
}

function publish(value: string | null) {
  access = value;
  version++;
  listeners.forEach(listener => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function useSignedIn() {
  return useSyncExternalStore(subscribe, () => access !== null);
}

function assertSession(id: number) {
  if (id !== sessionId) throw new Error("Phiên đã thay đổi");
}

async function revoke(refresh: string | null, bearer: string | null) {
  if (refresh || bearer) {
    await auth.post("/auth/logout", { refresh_token: refresh }, {
      headers: bearer ? { Authorization: `Bearer ${bearer}` } : {},
    });
  }
}

async function accept(id: number, tokens: Tokens) {
  if (!tokens.access_token || !tokens.refresh_token) throw new Error("Phản hồi đăng nhập thiếu token");
  try {
    await inStorage(async () => {
      assertSession(id);
      await SecureStore.setItemAsync(key, tokens.refresh_token);
      assertSession(id);
      publish(tokens.access_token);
    });
  } catch (error) {
    // Nếu đăng xuất trong lúc máy chủ xoay token, thu hồi cả cặp vừa cấp.
    await revoke(tokens.refresh_token, tokens.access_token).catch(() => {});
    throw error;
  }
}

export async function login(email: string, password: string) {
  const id = ++sessionId;
  publish(null);
  await inStorage(() => SecureStore.deleteItemAsync(key));
  assertSession(id);
  const form = `username=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`;
  const { data } = await auth.post<Tokens>("/auth/login", form, {
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
  });
  await accept(id, data);
}

export function logout(): Promise<void> {
  if (logoutPending) return logoutPending;
  const bearer = access;
  const id = ++sessionId;
  logoutPending = (async () => {
    let refreshToken: string | null = null;
    let cleared = false;
    const errors: unknown[] = [];
    await inStorage(async () => {
      try {
        refreshToken = await SecureStore.getItemAsync(key);
      } catch (error) {
        errors.push(error);
      }
      // Xóa token cục bộ ngay cả khi không đọc được để gửi thu hồi.
      try {
        await SecureStore.deleteItemAsync(key);
        cleared = true;
      } catch (error) {
        errors.push(error);
      }
    });
    // Vẫn thử thu hồi trên máy chủ nếu thao tác SecureStore thất bại.
    try {
      await revoke(refreshToken, bearer);
    } catch (error) {
      errors.push(error);
    }
    if (cleared && id === sessionId) publish(null);
    if (errors.length) throw new Error("Không thể hoàn tất đăng xuất", { cause: errors[0] });
  })().finally(() => { logoutPending = undefined; });
  return logoutPending;
}

async function rotate(id: number) {
  const token = await inStorage(() => SecureStore.getItemAsync(key));
  assertSession(id);
  if (!token) return false;
  try {
    const { data } = await auth.post<Tokens>("/auth/refresh", { refresh_token: token });
    await accept(id, data);
    return true;
  } catch (error) {
    assertSession(id);
    if (!isAxiosError(error) || ![401, 403].includes(error.response?.status ?? 0)) throw error;
    sessionId++;
    publish(null);
    await inStorage(() => SecureStore.deleteItemAsync(key));
    return false;
  }
}

function refresh() {
  const id = sessionId;
  if (pending?.id === id) return pending.promise;
  const promise = rotate(id).finally(() => {
    if (pending?.id === id) pending = undefined;
  });
  pending = { id, promise };
  return promise;
}

export async function restore() {
  if (logoutPending) return false;
  return access !== null || await refresh();
}

api.interceptors.request.use((config: Request) => {
  if (logoutPending) throw new Error("Đang đăng xuất");
  if (config.sessionId !== undefined) assertSession(config.sessionId);
  config.sessionId = sessionId;
  config.tokenVersion = version;
  if (access) config.headers.set("Authorization", `Bearer ${access}`);
  return config;
});

api.interceptors.response.use(response => {
  assertSession((response.config as Request).sessionId!);
  return response;
}, async (error: unknown) => {
  if (!isAxiosError(error) || error.response?.status !== 401) throw error;
  const config = error.config as Request | undefined;
  if (!config || config.retried || config.sessionId !== sessionId || !access || logoutPending) throw error;
  config.retried = true;
  // Một phản hồi 401 cũ có thể đến sau khi yêu cầu khác đã xoay token.
  if (config.tokenVersion === version && !await refresh()) throw error;
  assertSession(config.sessionId);
  return api.request(config);
});

export async function fetchConfig() {
  const { data } = await auth.get<Config>("/app/config", { timeout: 90_000 });
  return data;
}
