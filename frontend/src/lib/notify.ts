'use client'

import { toast } from 'sonner'
import { getApiErrorMessage } from '@/types/api.types'

/** Phản hồi cho người dùng về kết quả của một hành động. */
export function notifyError(error: unknown, fallback?: string): void {
  toast.error(getApiErrorMessage(error, fallback))
}

export function notifySuccess(message: string): void {
  toast.success(message)
}
