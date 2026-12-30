/** Ngôn ngữ được hỗ trợ; `vi` là mặc định. */
export const LOCALES = ['vi', 'en'] as const
export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = 'vi'

/** Cookie giữ ngôn ngữ; không dùng prefix locale trong URL để khỏi đổi cây route. */
export const LOCALE_COOKIE = 'locale'

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (LOCALES as readonly string[]).includes(value)
}
