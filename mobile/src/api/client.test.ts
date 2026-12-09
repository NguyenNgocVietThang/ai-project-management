import axios, { AxiosError, type AxiosAdapter, type AxiosResponse, type InternalAxiosRequestConfig } from "axios";
import * as SecureStore from "expo-secure-store";

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(),
  setItemAsync: jest.fn(),
  deleteItemAsync: jest.fn(),
}));

// Cài adapter trước khi nạp client để cả hai AxiosInstance đều dùng máy chủ giả.
const adapter = jest.fn<ReturnType<AxiosAdapter>, Parameters<AxiosAdapter>>();
axios.defaults.adapter = adapter;
const client: typeof import("./client") = jest.requireActual("./client");

function reply(config: InternalAxiosRequestConfig, data: unknown): AxiosResponse {
  return { config, data, headers: {}, status: 200, statusText: "OK" };
}
function reject(config: InternalAxiosRequestConfig, status = 401): never {
  throw new AxiosError("Lỗi", undefined, config, undefined, { ...reply(config, {}), status });
}
function signal() {
  let done!: () => void;
  const promise = new Promise<void>(resolve => { done = resolve; });
  return { done, promise };
}
const first = { access_token: "access-1", refresh_token: "refresh-1" };
const second = { access_token: "access-2", refresh_token: "refresh-2" };
let saved: string | null;
const previousUrl = process.env.EXPO_PUBLIC_API_URL;
afterAll(() => {
  if (previousUrl === undefined) delete process.env.EXPO_PUBLIC_API_URL;
  else process.env.EXPO_PUBLIC_API_URL = previousUrl;
});
beforeEach(() => {
  process.env.EXPO_PUBLIC_API_URL = "https://example.test/api/v1";
  jest.clearAllMocks();
  saved = null;
  jest.mocked(SecureStore.getItemAsync).mockImplementation(async () => saved);
  jest.mocked(SecureStore.setItemAsync).mockImplementation(async (_, value) => { saved = value; });
  jest.mocked(SecureStore.deleteItemAsync).mockImplementation(async () => { saved = null; });
  adapter.mockImplementation(async config => reply(config, first));
});
afterEach(async () => {
  adapter.mockImplementation(async config => reply(config, {}));
  await client.logout();
});

test("đăng nhập dùng form, chỉ ghi refresh token và thu hồi cả hai token khi đăng xuất", async () => {
  await client.login("a+b@mail.test", "x &y");
  const [request] = adapter.mock.calls[0];
  expect(request.headers.get("X-Client")).toBe("android");
  expect(request.data).toBe("username=a%2Bb%40mail.test&password=x%20%26y");
  expect(SecureStore.setItemAsync).toHaveBeenCalledTimes(1);
  expect(saved).toBe(first.refresh_token);
  await client.logout();
  const [last] = adapter.mock.calls[1];
  expect(last.headers.get("Authorization")).toBe("Bearer access-1");
  expect(JSON.parse(last.data)).toEqual({ refresh_token: first.refresh_token });
  expect(saved).toBeNull();
});

test("các 401 đến trước và sau khi xoay token chỉ gây một lần refresh", async () => {
  await client.login("a", "b");
  const rotate = signal();
  const late = signal();
  const retried = signal();
  const initialRequests = signal();
  let initial = 0;
  let count = 0;
  adapter.mockImplementation(async config => {
    if (config.url === "/auth/refresh") {
      count++;
      await rotate.promise;
      return reply(config, second);
    }
    if (config.headers.get("Authorization") === "Bearer access-1") {
      if (++initial === 3) initialRequests.done();
      if (config.url === "/late") await late.promise;
      reject(config);
    }
    expect(config.headers.get("Authorization")).toBe("Bearer access-2");
    retried.done();
    return reply(config, {});
  });
  const requests = Promise.all(["/a", "/b", "/late"].map(path => client.api.get(path)));
  await initialRequests.promise;
  rotate.done();
  await retried.promise;
  late.done();
  await requests;
  expect(count).toBe(1);
  expect(saved).toBe(second.refresh_token);
});

test("đăng xuất giữa lúc refresh không khôi phục phiên và thu hồi cặp token đến muộn", async () => {
  saved = first.refresh_token;
  const started = signal();
  const finish = signal();
  adapter.mockImplementation(async config => {
    if (config.url === "/auth/refresh") {
      started.done();
      await finish.promise;
      return reply(config, second);
    }
    return reply(config, {});
  });
  const restore = client.restore();
  await started.promise;
  await client.logout();
  finish.done();
  await expect(restore).rejects.toThrow();
  expect(saved).toBeNull();
  expect(adapter.mock.calls.some(([config]) => config.url === "/auth/logout"
    && config.headers.get("Authorization") === "Bearer access-2")).toBe(true);
});

test("lỗi mạng giữ token để thử lại, token bị từ chối được xóa", async () => {
  saved = first.refresh_token;
  adapter.mockRejectedValueOnce(new Error("offline"));
  await expect(client.restore()).rejects.toThrow("offline");
  expect(saved).toBe(first.refresh_token);
  adapter.mockImplementationOnce(async config => reject(config));
  await expect(client.restore()).resolves.toBe(false);
  expect(saved).toBeNull();
});

test("vẫn xóa token và thu hồi access token khi SecureStore không đọc được", async () => {
  await client.login("a", "b");
  jest.mocked(SecureStore.getItemAsync).mockRejectedValueOnce(new Error("không đọc được"));
  await expect(client.logout()).rejects.toThrow("Không thể hoàn tất đăng xuất");
  const [request] = adapter.mock.calls[1];
  expect(request.headers.get("Authorization")).toBe("Bearer access-1");
  expect(JSON.parse(request.data)).toEqual({ refresh_token: null });
  expect(saved).toBeNull();
  await expect(client.restore()).resolves.toBe(false);
});

test("vẫn thu hồi cả hai token khi SecureStore không xóa được; lần thử lại xóa token", async () => {
  await client.login("a", "b");
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error("không xóa được"));
  await expect(client.logout()).rejects.toThrow("Không thể hoàn tất đăng xuất");
  const [request] = adapter.mock.calls[1];
  expect(request.headers.get("Authorization")).toBe("Bearer access-1");
  expect(JSON.parse(request.data)).toEqual({ refresh_token: first.refresh_token });
  expect(saved).toBe(first.refresh_token);
  await expect(client.logout()).resolves.toBeUndefined();
  expect(saved).toBeNull();
});

test("lỗi thu hồi trên máy chủ không phục hồi phiên đã xóa tại máy", async () => {
  await client.login("a", "b");
  adapter.mockRejectedValueOnce(new Error("offline"));
  await expect(client.logout()).rejects.toThrow("Không thể hoàn tất đăng xuất");
  expect(saved).toBeNull();
  await expect(client.restore()).resolves.toBe(false);
});

test("chặn yêu cầu ứng dụng mới trong lúc đăng xuất nhưng vẫn gọi API thu hồi", async () => {
  await client.login("a", "b");
  const started = signal();
  const finish = signal();
  jest.mocked(SecureStore.getItemAsync).mockImplementationOnce(async () => {
    started.done();
    await finish.promise;
    return saved;
  });
  const pending = client.logout();
  expect(client.logout()).toBe(pending);
  await started.promise;
  try {
    await expect(client.api.get("/users/me")).rejects.toThrow("Đang đăng xuất");
    expect(adapter).toHaveBeenCalledTimes(1);
  } finally {
    finish.done();
    await pending;
  }
  expect(adapter.mock.calls[1][0].url).toBe("/auth/logout");
});

test("lỗi xóa cục bộ và lỗi mạng không giả báo đăng xuất thành công", async () => {
  await client.login("a", "b");
  jest.mocked(SecureStore.deleteItemAsync).mockRejectedValueOnce(new Error("không xóa được"));
  adapter.mockRejectedValueOnce(new Error("offline"));
  await expect(client.logout()).rejects.toThrow("Không thể hoàn tất đăng xuất");
  expect(adapter.mock.calls[1][0].url).toBe("/auth/logout");
  expect(saved).toBe(first.refresh_token);
  await expect(client.logout()).resolves.toBeUndefined();
  expect(saved).toBeNull();
});

test("cold start lấy cấu hình công khai bằng GET với timeout dài", async () => {
  await client.fetchConfig();
  const [request] = adapter.mock.calls[0];
  expect(request).toMatchObject({ method: "get", url: "/app/config", timeout: 90_000 });
  expect(request.headers.get("Authorization")).toBeUndefined();
});

test.each(["", "không-phải-url", "ftp://example.test/api/v1", "https://example.test/"])(
  "chặn địa chỉ API sai trước khi gửi yêu cầu (%s)", async url => {
    process.env.EXPO_PUBLIC_API_URL = url;
    await expect(client.fetchConfig()).rejects.toBeInstanceOf(client.ApiConfigurationError);
    expect(adapter).not.toHaveBeenCalled();
  },
);
