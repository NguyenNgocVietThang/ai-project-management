import { create } from 'zustand'
import Cookies from 'js-cookie'
import type { AccessTokenResponse, User } from '@/types/auth.types'

interface AuthState {
  /** Chỉ nằm trong bộ nhớ. Xem ghi chú về lưu trữ bên dưới. */
  accessToken: string | null
  user: User | null
  /** Mốc đục trong bộ nhớ; không bao giờ đưa credential vào query key. */
  sessionId: number
  tokenVersion: number
  /** True khi lần bootstrap phiên lúc khởi động đã chạy xong (thành hay bại). */
  hasHydrated: boolean
  isAuthenticated: () => boolean
  setTokens: (tokens: AccessTokenResponse) => void
  setUser: (user: User) => void
  clear: () => void
  setHasHydrated: (value: boolean) => void
}

/** Cờ do server đặt, KHÔNG chứa bí mật — chỉ cho biết có phiên hay không. */
const SESSION_FLAG_COOKIE = 'has-session'

/** Auth store toàn cục, đọc được ngoài React qua `authStore.getState()`. Không ghi gì xuống đĩa:
 * access token chỉ sống trong bộ nhớ, refresh token nằm trong cookie httpOnly. */
export const useAuthStore = create<AuthState>()((set, get) => ({
  accessToken: null,
  user: null,
  sessionId: 0,
  tokenVersion: 0,
  hasHydrated: false,
  isAuthenticated: () => Boolean(get().accessToken),
  setTokens: (tokens) => set(state => ({
    accessToken: tokens?.access_token ?? null,
    sessionId: state.sessionId + (state.accessToken ? 0 : 1),
    tokenVersion: state.tokenVersion + 1,
  })),
  setUser: (user) => set({ user }),
  clear: () => {
    // Cookie thật là httpOnly, chỉ server xoá được (qua /auth/logout); dọn cờ này để middleware
    // không coi người dùng còn đăng nhập khi request logout lỗi.
    Cookies.remove(SESSION_FLAG_COOKIE, { path: '/' })
    set(state => ({ accessToken: null, user: null, sessionId: state.sessionId + 1, tokenVersion: state.tokenVersion + 1 }))
  },
  setHasHydrated: (value) => set({ hasHydrated: value }),
}))

export const authStore = useAuthStore

export function hasSessionCookie(): boolean {
  return Cookies.get(SESSION_FLAG_COOKIE) === '1'
}

/** Đăng nhập/đổi tài khoản tạo danh tính mới, còn refresh chỉ xoay token. */
export function startAuthSession(tokens: AccessTokenResponse): number {
  useAuthStore.setState(state => ({
    accessToken: tokens.access_token,
    user: null,
    sessionId: state.sessionId + 1,
    tokenVersion: state.tokenVersion + 1,
  }))
  return useAuthStore.getState().sessionId
}
