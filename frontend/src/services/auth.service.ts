import { api } from '@/services/api'
import { authStore } from '@/store/authStore'
import type {
  AuthMessageResponse,
  LoginCredentials,
  RegisterCredentials,
  ResetPasswordRequest,
  AccessTokenResponse,
  User,
} from '@/types/auth.types'

export const authService = {
  async register(credentials: RegisterCredentials): Promise<User> {
    const { data } = await api.post<User>('/auth/register', credentials)
    return data
  },

  /**
   * Endpoint `/auth/login` ở backend là OAuth2PasswordRequestForm — nó mong đợi
   * application/x-www-form-urlencoded với trường `username` (là email) và `password`,
   * không phải JSON.
   */
  async login({ email, password }: LoginCredentials): Promise<AccessTokenResponse> {
    const body = new URLSearchParams()
    body.set('username', email)
    body.set('password', password)

    const { data } = await api.post<AccessTokenResponse>('/auth/login', body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    })
    return data
  },

  /** Đổi lấy mã dùng một lần mà OAuth redirect mang về. */
  async exchangeOAuthCode(code: string): Promise<AccessTokenResponse> {
    const { data } = await api.post<AccessTokenResponse>('/auth/oauth/exchange', { code })
    return data
  },

  /** Refresh token tới từ cookie httpOnly, nên lời gọi này không có body. */
  async refresh(): Promise<AccessTokenResponse> {
    const { data } = await api.post<AccessTokenResponse>('/auth/refresh')
    return data
  },

  /** Credential dùng một lần cho WebSocket handshake. Xin lại trước mỗi lần kết
   * nối, kể cả khi kết nối lại — vé chỉ sống 60 giây và dùng được một lần. */
  async webSocketTicket(): Promise<string> {
    const { data } = await api.post<{ ticket: string }>('/auth/ws-ticket')
    return data.ticket
  },

  async me(): Promise<User> {
    const sessionId = authStore.getState().sessionId
    const { data } = await api.get<User>('/auth/me')
    const current = authStore.getState()
    if (!current.accessToken || current.sessionId !== sessionId) {
      throw new Error('Session changed while loading profile')
    }
    return data
  },

  /** Server đọc refresh token từ cookie httpOnly và thu hồi cả nó lẫn access token đi kèm, rồi
   * xoá cookie phiên. */
  async logout(): Promise<void> {
    // Lấy token trước khi useAuth xóa danh tính cục bộ.
    const accessToken = authStore.getState().accessToken
    await api.post('/auth/logout', undefined, {
      headers: { Authorization: accessToken ? `Bearer ${accessToken}` : undefined },
    })
  },

  async forgotPassword(email: string): Promise<AuthMessageResponse> {
    const { data } = await api.post<AuthMessageResponse>('/auth/forgot-password', { email })
    return data
  },

  async resetPassword(credentials: ResetPasswordRequest): Promise<AuthMessageResponse> {
    const { data } = await api.post<AuthMessageResponse>('/auth/reset-password', credentials)
    return data
  },

  async verifyEmail(token: string, password?: string): Promise<AuthMessageResponse> {
    // Không có mật khẩu thì máy chủ chỉ chấp nhận khi đang đăng nhập đúng tài khoản.
    const { data } = await api.post<AuthMessageResponse>('/auth/verify-email', { token, password })
    return data
  },

  async resendEmailVerification(): Promise<AuthMessageResponse> {
    const { data } = await api.post<AuthMessageResponse>('/auth/resend-verification')
    return data
  },
}
