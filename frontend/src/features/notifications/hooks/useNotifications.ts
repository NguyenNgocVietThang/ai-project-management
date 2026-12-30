'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'
import { connectWebSocket } from '@/lib/ws-client'
import { authService } from '@/services/auth.service'
import { WS_BASE_URL } from '@/services/api'
import { useAuthStore } from '@/store/authStore'
import { notificationService } from '../services/notification.service'
import type { UnreadCountResponse } from '../types/notification.types'

export const NOTIFICATION_KEYS = {
  list: (params?: object) => ['notifications', params] as const,
  unreadCount: ['notifications', 'unread-count'] as const,
}

/** Số badge chưa đọc. Poll chỉ là lưới an toàn; cập nhật chính đi qua useNotificationSocket. */
export function useUnreadCount() {
  return useQuery({
    queryKey: NOTIFICATION_KEYS.unreadCount,
    queryFn: notificationService.getUnreadCount,
    refetchInterval: 120_000,
    staleTime: 60_000,
  })
}

/** Mở WebSocket thông báo và giữ cache đồng bộ khi có push. Mount một lần ở layout dashboard. */
export function useNotificationSocket() {
  const qc = useQueryClient()
  // Hook mount ở shell dashboard, có thể trước khi phiên được khôi phục từ cookie refresh; access
  // token là dependency để effect chạy lại khi có token.
  const accessToken = useAuthStore((state) => state.accessToken)

  useEffect(() => {
    if (!accessToken) return

    const client = connectWebSocket({
      buildUrl: async () => {
        if (!useAuthStore.getState().accessToken) return null
        const ticket = await authService.webSocketTicket()
        return `${WS_BASE_URL}/ws/notifications?ticket=${encodeURIComponent(ticket)}`
      },
      onMessage: () => {
        qc.setQueryData<UnreadCountResponse>(NOTIFICATION_KEYS.unreadCount, (old) => ({
          unread_count: (old?.unread_count ?? 0) + 1,
        }))
        qc.invalidateQueries({ queryKey: ['notifications'] })
      },
    })

    return () => client.close()
  }, [qc, accessToken])
}

export function useNotifications(params?: {
  unread_only?: boolean
  page?: number
  page_size?: number
}) {
  return useQuery({
    queryKey: NOTIFICATION_KEYS.list(params),
    queryFn: () => notificationService.list(params),
    staleTime: 15_000,
  })
}

export function useMarkRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}

export function useMarkAllRead() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationService.markAllRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}

export function useDeleteNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationService.delete,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] })
    },
  })
}
