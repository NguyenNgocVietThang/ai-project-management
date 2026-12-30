'use client'

import { useLocale } from 'next-intl'
import { localizeApiError } from './errors'

/** Phân giải lúc render để lỗi đang hiển thị đổi theo ngôn ngữ. */
export function useApiErrorMessage() {
  const locale = useLocale()
  return (error: unknown, fallback?: string) => localizeApiError(error, locale, fallback)
}

