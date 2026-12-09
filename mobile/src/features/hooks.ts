import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import type { components } from '../api/generated';

type Schema = components['schemas'];
const pageSize = 20;
const taskKey = (id: number) => ['task', id] as const;
const historyKey = (id: number) => ['worklogs', id] as const;

export function useUnreadCount() {
  return useQuery({
    queryKey: ['notifications', 'unreadCount'],
    queryFn: async ({ signal }) => (await api.get<Schema['UnreadCountResponse']>('/notifications/unread-count', { signal })).data.unread_count,
  });
}

export function useNotifications(unread: boolean) {
  return useInfiniteQuery({
    queryKey: ['notifications', unread],
    initialPageParam: 1,
    queryFn: async ({ pageParam, signal }) => (await api.get<Schema['NotificationListResponse']>('/notifications/', {
      params: { page: pageParam, page_size: pageSize, unread_only: unread }, signal,
    })).data,
    getNextPageParam: last => last.page < last.total_pages ? last.page + 1 : undefined,
  });
}

type NotificationAction = { action: 'all' } | { action: 'read' | 'delete'; id: number };
export function useNotificationAction() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (input: NotificationAction) => {
      if (input.action === 'all') await api.patch('/notifications/read-all');
      else if (input.action === 'read') await api.patch(`/notifications/${input.id}/read`);
      else await api.delete(`/notifications/${input.id}`);
    },
    onSuccess: () => cache.invalidateQueries({ queryKey: ['notifications'] }),
  });
}

export function useAssignments() {
  return useInfiniteQuery({
    queryKey: ['assignments'],
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => (await api.get<Schema['AssignmentResponse'][]>('/users/me/assignments', {
      params: { offset: pageParam, limit: pageSize }, signal,
    })).data,
    getNextPageParam: (last, _pages, offset) => last.length === pageSize ? offset + last.length : undefined,
  });
}

export function useTask(id: number) {
  return useQuery({
    queryKey: taskKey(id),
    enabled: Number.isSafeInteger(id) && id > 0,
    queryFn: async ({ signal }) => (await api.get<Schema['TaskDetailResponse']>(`/tasks/${id}`, { signal })).data,
  });
}

type TaskStatus = Schema['TaskStatusUpdate']['status'];
const transitions: Record<TaskStatus, readonly TaskStatus[]> = {
  TODO: ['IN_PROGRESS', 'BLOCKED'],
  IN_PROGRESS: ['TODO', 'IN_REVIEW', 'BLOCKED'],
  IN_REVIEW: ['IN_PROGRESS', 'DONE', 'BLOCKED'],
  DONE: ['IN_REVIEW'],
  BLOCKED: ['TODO', 'IN_PROGRESS'],
};

export function availableTransitions(status: string): readonly TaskStatus[] {
  return Object.hasOwn(transitions, status) ? transitions[status as TaskStatus] : [];
}

export function useChangeStatus(id: number) {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: async (status: TaskStatus) => api.post(`/tasks/${id}/status`, { status } satisfies Schema['TaskStatusUpdate']),
    onSettled: () => cache.invalidateQueries({ queryKey: taskKey(id) }),
  });
}

export function useActiveTimer() {
  return useQuery({
    queryKey: ['activeTimer'],
    queryFn: async ({ signal }) => (await api.get<Schema['WorklogResponse'] | null>('/users/me/worklogs/active', { signal })).data,
  });
}

// Đọc lại trạng thái sau khi bộ đếm được bật hoặc dừng trên web.
export function useRefreshWorklogs() {
  const cache = useQueryClient();
  return async (taskId: number, canRead: boolean) => {
    const queries = [cache.invalidateQueries({ queryKey: ['activeTimer'] })];
    if (Number.isSafeInteger(taskId) && taskId > 0) {
      queries.push(cache.invalidateQueries({ queryKey: taskKey(taskId) }));
      if (canRead) queries.push(cache.invalidateQueries({ queryKey: historyKey(taskId) }));
    }
    await Promise.all(queries);
  };
}

type WorkAction = { action: 'start'; taskId: number } | { action: 'stop'; taskId: number; logId: number }
  | { action: 'manual'; taskId: number; body: Schema['WorklogCreate'] };

export function useWorklogHistory(id: number, enabled: boolean) {
  return useInfiniteQuery({
    queryKey: historyKey(id),
    enabled,
    initialPageParam: 0,
    queryFn: async ({ pageParam, signal }) => (await api.get<Schema['WorklogResponse'][]>(`/tasks/${id}/worklogs`, {
      params: { offset: pageParam, limit: pageSize }, signal,
    })).data,
    getNextPageParam: (last, _pages, offset) => last.length === pageSize ? offset + last.length : undefined,
  });
}

export function useWorkAction() {
  const cache = useQueryClient();
  return useMutation({
    retry: false,
    mutationFn: async (input: WorkAction) => {
      if (input.action === 'stop') await api.post(`/worklogs/${input.logId}/stop`);
      else if (input.action === 'start') await api.post(`/tasks/${input.taskId}/worklogs/start`);
      else await api.post(`/tasks/${input.taskId}/worklogs`, input.body);
    },
    onSettled: async (_data, _error, input) => {
      await Promise.all([
        cache.invalidateQueries({ queryKey: ['activeTimer'] }),
        cache.invalidateQueries({ queryKey: taskKey(input.taskId) }),
        cache.invalidateQueries({ queryKey: historyKey(input.taskId) }),
      ]);
    },
  });
}
