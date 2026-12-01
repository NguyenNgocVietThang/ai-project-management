import { createContext, useContext, useState, useEffect, useRef, type PropsWithChildren } from "react";
import { useColorScheme } from "react-native";
import * as SecureStore from "expo-secure-store";
import { createInstance } from "i18next";
import { I18nextProvider } from "react-i18next";
import { en, vi } from "../features/messages";
import { defaults, parsePreferences, type Preferences } from "./model";

const messages = {
  vi: { ...vi, shell: {
    configError: "Hãy đặt EXPO_PUBLIC_API_URL thành địa chỉ HTTP(S) của máy chủ, kết thúc bằng /api/v1, rồi khởi động lại ứng dụng.",
    waking: "Đang đánh thức máy chủ…", retry: "Thử lại", failed: "Không thể kết nối với máy chủ.",
    maintenance: "Hệ thống đang bảo trì.", upgrade: "Vui lòng cập nhật ứng dụng để tiếp tục.",
    login: "Đăng nhập", email: "Email", password: "Mật khẩu", loginError: "Đăng nhập thất bại. Vui lòng kiểm tra thông tin và thử lại.",
    settings: "Cài đặt", tasks: "Việc của tôi", notifications: "Thông báo", worklogs: "Nhật ký công việc",
    language: "Ngôn ngữ", theme: "Giao diện", system: "Theo hệ thống", light: "Sáng", dark: "Tối",
    logout: "Đăng xuất", saveError: "Không thể lưu cài đặt.", logoutError: "Đăng xuất thất bại."
  }},
  en: { ...en, shell: {
    configError: "Set EXPO_PUBLIC_API_URL to the server’s HTTP(S) address ending in /api/v1, then restart the app.",
    waking: "Waking up the server…", retry: "Try again", failed: "Could not connect to the server.",
    maintenance: "The system is under maintenance.", upgrade: "Update the app to continue.",
    login: "Sign in", email: "Email", password: "Password", loginError: "Sign-in failed. Check your details and try again.",
    settings: "Settings", tasks: "My tasks", notifications: "Notifications", worklogs: "Work logs",
    language: "Language", theme: "Appearance", system: "System", light: "Light", dark: "Dark",
    logout: "Sign out", saveError: "Could not save settings.", logoutError: "Could not sign out."
  }},
};
const i18n = createInstance();
void i18n.init({ lng: "vi", fallbackLng: "vi", resources: { vi: { translation: messages.vi }, en: { translation: messages.en } }, interpolation: { escapeValue: false } });
const key = "mobile-preferences";
const PreferencesContext = createContext({ ...defaults, dark: false, save: async (_patch: Partial<Preferences>) => {} });
export const usePreferences = () => useContext(PreferencesContext);

export function PreferencesProvider({children}: PropsWithChildren) {
  const [value, setValue] = useState(defaults);
  const [ready, setReady] = useState(false);
  const scheme = useColorScheme();
  const queue = useRef(Promise.resolve());
  const latest = useRef(defaults);
  useEffect(() => {
    let active = true;
    async function load() {
      const raw = await SecureStore.getItemAsync(key).catch(() => null);
      if (!active) return;
      latest.current = parsePreferences(raw);
      await i18n.changeLanguage(latest.current.language);
      if (active) { setValue(latest.current); setReady(true); }
    }
    void load();
    return () => { active = false; };
  }, []);
  function save(patch: Partial<Preferences>) {
    // Tuần tự hóa thao tác ghi để hai thay đổi nhanh đều được lưu.
    const next = queue.current.then(async () => {
      const updated = { ...latest.current, ...patch };
      await SecureStore.setItemAsync(key, JSON.stringify(updated));
      latest.current = updated;
      await i18n.changeLanguage(updated.language);
      setValue(updated);
    });
    queue.current = next.catch(() => {});
    return next;
  }
  return <I18nextProvider i18n={i18n}><PreferencesContext.Provider value={{...value, dark: value.theme === "system" ? scheme === "dark" : value.theme === "dark", save}}>{ready && children}</PreferencesContext.Provider></I18nextProvider>;
}
