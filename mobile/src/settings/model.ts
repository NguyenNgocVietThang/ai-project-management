import { isAxiosError } from "axios";
import type { components } from "../api/generated";

export type ThemeChoice = "system" | "light" | "dark";
export type Language = "vi" | "en";
export type Preferences = { theme: ThemeChoice; language: Language };
export const defaults: Preferences = { theme: "system", language: "vi" };

// Máy chủ có thể đang khởi động. Chỉ lặp lại một lần cho mỗi lần thử của người dùng.
export async function readStartupConfig<T>(read: () => Promise<T>, active: () => boolean) {
  try {
    return await read();
  } catch (error) {
    if (!active() || !isAxiosError(error)) throw error;
    const transient = error.response
      ? [502, 503, 504].includes(error.response.status)
      : ["ERR_NETWORK", "ECONNABORTED", "ETIMEDOUT"].includes(error.code ?? "");
    if (!transient) throw error;
    return read();
  }
}

export function parsePreferences(value: string | null): Preferences {
  if (!value) return defaults;
  try {
    const parsed = JSON.parse(value);
    return {
      theme: ["light", "dark"].includes(parsed?.theme) ? parsed.theme : "system",
      language: parsed?.language === "en" ? "en" : "vi",
    };
  } catch {
    return defaults;
  }
}

type StartupConfig = Pick<components["schemas"]["AppConfigResponse"], "maintenance" | "min_supported_version">;

export function startupGate(config: StartupConfig, current: string) {
  if (config.maintenance) return "maintenance";
  const parts = current.split(".").map(Number);
  const minimum = config.min_supported_version.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if (parts[i] < minimum[i]) return "upgrade";
    if (parts[i] > minimum[i]) return "ready";
  }
  return "ready";
}
