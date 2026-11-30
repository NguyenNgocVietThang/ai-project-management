'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { DiffTarget } from '@/features/versions/types'
import { projectKeys } from '@/features/projects/hooks/useProjects'
import { taskKeys } from '@/features/tasks/hooks/useTasks'
import { versionService } from '@/features/versions/versions'

export const versionKeys = {
  all: ['project-versions'] as const,
  project: (projectId: number) => [...versionKeys.all, projectId] as const,
  list: (projectId: number) => [...versionKeys.all, projectId, 'list'] as const,
  diff: (projectId: number, baseId: number, target: DiffTarget) => [...versionKeys.all, projectId, 'diff', baseId, target] as const,
  snapshot: (projectId: number, versionId: number) => [...versionKeys.all, projectId, 'snapshot', versionId] as const,
  restorePreview: (projectId: number, versionId: number) => [...versionKeys.all, projectId, 'restore-preview', versionId] as const,
}

export function useProjectVersions(projectId: number) {
  return useQuery({
    queryKey: versionKeys.list(projectId),
    queryFn: () => versionService.list(projectId),
    enabled: Number.isFinite(projectId),
  })
}

/** Diff chỉ chạy khi đã chọn đủ hai phía và khác nhau. */
export function useVersionDiff(projectId: number, baseId: number | null, target: DiffTarget | null) {
  const ready = Number.isFinite(projectId) && baseId !== null && target !== null && baseId !== target
  return useQuery({
    queryKey: versionKeys.diff(projectId, baseId ?? -1, target ?? 'current'),
    queryFn: () => versionService.diff(projectId, baseId as number, target as DiffTarget),
    enabled: ready,
    // Diff giữa hai phiên bản đã lưu không đổi; so với hiện trạng thì luôn tải mới.
    staleTime: target === 'current' ? 0 : Infinity,
  })
}

export function useCreateBaseline(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: (body: { label: string; description: string | null }) => versionService.createBaseline(projectId, body),
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: versionKeys.list(projectId) })
    },
  })
}

/**
 * Snapshot đầy đủ của một phiên bản. Snapshot của phiên bản đã lưu không đổi nên giữ cache lâu;
 * chỉ bật khi cần, ví dụ để tra tên mục mà diff không chứa.
 */
export function useVersionSnapshot(projectId: number, versionId: number, enabled: boolean) {
  return useQuery({
    queryKey: versionKeys.snapshot(projectId, versionId),
    queryFn: () => versionService.withSnapshot(projectId, versionId),
    enabled: enabled && Number.isFinite(projectId),
    staleTime: Infinity,
  })
}

/**
 * Xem trước khôi phục về phiên bản. Endpoint là POST nhưng không ghi dữ liệu, nên dùng query
 * để có trạng thái tải/lỗi và refetch khi cần xem trước lại. Không tự refetch khi focus cửa sổ:
 * bảng thay đổi phải giữ nguyên đúng bản PM đang đọc cho tới khi họ chủ động xem trước lại.
 */
export function useRestorePreview(projectId: number, versionId: number) {
  return useQuery({
    queryKey: versionKeys.restorePreview(projectId, versionId),
    queryFn: () => versionService.restorePreview(projectId, versionId),
    enabled: Number.isFinite(projectId),
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  })
}

/**
 * Xác nhận khôi phục bằng preview_token. Sau khi xong làm mới danh sách phiên bản, mọi truy vấn
 * task của dự án (gồm dependency và CPM/Gantt nằm dưới taskKeys.project) và chi tiết dự án
 * (ngày của giai đoạn, mốc).
 */
export function useRestoreVersion(projectId: number) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: ({ versionId, previewToken }: { versionId: number; previewToken: string }) =>
      versionService.restore(projectId, versionId, previewToken),
    onSuccess: () => {
      // Không làm mới query xem trước đang mở: token cũ đã dùng xong, hộp thoại chuyển sang màn kết quả.
      void client.invalidateQueries({
        queryKey: versionKeys.project(projectId),
        predicate: (query) => query.queryKey[2] !== 'restore-preview',
      })
      void client.invalidateQueries({ queryKey: taskKeys.project(projectId) })
      void client.invalidateQueries({ queryKey: projectKeys.detail(projectId) })
    },
  })
}
