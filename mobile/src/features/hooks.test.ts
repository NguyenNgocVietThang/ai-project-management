import { useInfiniteQuery, useMutation, useQuery } from '@tanstack/react-query';
import { api } from '../api/client';
import { availableTransitions, useActiveTimer, useAssignments, useChangeStatus, useNotificationAction, useNotifications, useRefreshWorklogs, useUnreadCount, useWorkAction, useWorklogHistory } from './hooks';

jest.mock('../api/client', () => ({ api: { get: jest.fn(), post: jest.fn(), patch: jest.fn(), delete: jest.fn() } }));
const mockInvalidate = jest.fn();
jest.mock('@tanstack/react-query', () => ({
  useInfiniteQuery: jest.fn(), useQuery: jest.fn(), useMutation: jest.fn(),
  useQueryClient: () => ({ invalidateQueries: mockInvalidate }),
}));

// Lấy cấu hình thực tế mà hook chuyển cho TanStack Query để kiểm tra giao tiếp API.
function options(hook: unknown) {
  return (hook as jest.Mock).mock.lastCall![0];
}

beforeEach(() => { jest.clearAllMocks(); });

test('notifications preserve filter and stop at the last page', async () => {
  jest.mocked(api.get).mockResolvedValue({ data: { items: [] } });
  useNotifications(true);
  const config = options(useInfiniteQuery);
  await config.queryFn({ pageParam: 2 });
  expect(api.get).toHaveBeenCalledWith('/notifications/', expect.objectContaining({ params: { page: 2, page_size: 20, unread_only: true } }));
  expect(config.getNextPageParam({ page: 2, total_pages: 3 })).toBe(3);
  expect(config.getNextPageParam({ page: 3, total_pages: 3 })).toBeUndefined();
});

test('assignments advance by offset and stop at a short page', async () => {
  jest.mocked(api.get).mockResolvedValue({ data: [] });
  useAssignments();
  const config = options(useInfiniteQuery);
  await config.queryFn({ pageParam: 20 });
  expect(api.get).toHaveBeenCalledWith('/users/me/assignments', expect.objectContaining({ params: { limit: 20, offset: 20 } }));
  expect(config.getNextPageParam(Array(20), [], 20)).toBe(40);
  expect(config.getNextPageParam([], [], 40)).toBeUndefined();
});

test('notification mutations refresh both inbox filters', async () => {
  jest.mocked(api.get).mockResolvedValue({ data: { unread_count: 4 } });
  useUnreadCount();
  await expect(options(useQuery).queryFn({})).resolves.toBe(4);
  expect(api.get).toHaveBeenCalledWith('/notifications/unread-count', expect.any(Object));
  useNotificationAction();
  const config = options(useMutation);
  await config.mutationFn({ action: 'read', id: 3 });
  await config.mutationFn({ action: 'all' });
  await config.mutationFn({ action: 'delete', id: 9 });
  await config.onSuccess();
  expect(api.patch).toHaveBeenCalledWith('/notifications/3/read');
  expect(api.patch).toHaveBeenCalledWith('/notifications/read-all');
  expect(api.delete).toHaveBeenCalledWith('/notifications/9');
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ['notifications'] });
});

test('only known server statuses expose typed status changes', () => {
  expect(availableTransitions('TODO')).toEqual(['IN_PROGRESS', 'BLOCKED']);
  expect(availableTransitions('UNKNOWN')).toEqual([]);
  expect(availableTransitions('constructor')).toEqual([]);
});

test('status change refetches detail', async () => {
  useChangeStatus(3);
  const config = options(useMutation);
  await config.mutationFn('IN_REVIEW');
  await config.onSettled();
  expect(api.post).toHaveBeenCalledWith('/tasks/3/status', { status: 'IN_REVIEW' });
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ['task', 3] });
});

test('timer reads server state and sends stop by worklog ID', async () => {
  jest.mocked(api.get).mockResolvedValue({ data: null });
  useActiveTimer();
  await expect(options(useQuery).queryFn({})).resolves.toBeNull();
  useWorkAction();
  const config = options(useMutation);
  const stop = { action: 'stop', taskId: 3, logId: 42 };
  await config.mutationFn({ action: 'start', taskId: 3 });
  await config.mutationFn(stop);
  const body = { hours: 2, log_date: '2026-11-01' };
  await config.mutationFn({ action: 'manual', taskId: 3, body });
  await config.onSettled(undefined, null, stop);
  expect(api.post).toHaveBeenCalledWith('/tasks/3/worklogs/start');
  expect(api.post).toHaveBeenCalledWith('/worklogs/42/stop');
  expect(api.post).toHaveBeenCalledWith('/tasks/3/worklogs', body);
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: ['activeTimer'] });
});

test('explicit refresh reconciles the timer, task and allowed history', async () => {
  const refresh = useRefreshWorklogs();
  await refresh(3, true);
  expect(mockInvalidate.mock.calls.map(([options]) => options.queryKey))
    .toEqual([['activeTimer'], ['task', 3], ['worklogs', 3]]);
  mockInvalidate.mockClear();
  await refresh(3, false);
  expect(mockInvalidate.mock.calls.map(([options]) => options.queryKey))
    .toEqual([['activeTimer'], ['task', 3]]);
  mockInvalidate.mockClear();
  await refresh(NaN, true);
  expect(mockInvalidate.mock.calls.map(([options]) => options.queryKey)).toEqual([['activeTimer']]);
});

test('manual writes reconcile history after an ambiguous failure without replaying the POST', async () => {
  useWorklogHistory(3, true);
  const history = options(useInfiniteQuery);
  jest.mocked(api.get).mockResolvedValue({ data: [] });
  await history.queryFn({ pageParam: 20 });
  expect(api.get).toHaveBeenCalledWith('/tasks/3/worklogs', expect.objectContaining({ params: { offset: 20, limit: 20 } }));
  expect(history.getNextPageParam([], [], 20)).toBeUndefined();
  useWorkAction();
  const config = options(useMutation);
  const input = { action: 'manual', taskId: 3, body: { hours: 1, log_date: '2026-11-02' } };
  const error = new Error('Network Error');
  jest.mocked(api.post).mockRejectedValueOnce(error);
  await expect(config.mutationFn(input)).rejects.toBe(error);
  await config.onSettled(undefined, error, input);
  expect(config.retry).toBe(false);
  expect(api.post).toHaveBeenCalledTimes(1);
  expect(mockInvalidate).toHaveBeenCalledWith({ queryKey: history.queryKey });
});
