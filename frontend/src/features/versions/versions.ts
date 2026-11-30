import { api } from '@/services/api'
import type { DiffTarget, ProjectVersion, RestorePreview, RestoreResult, VersionDiff } from '@/features/versions/types'

export const versionService = {
  async list(projectId: number): Promise<ProjectVersion[]> {
    const { data } = await api.get<ProjectVersion[]>(`/projects/${projectId}/versions`)
    return data
  },
  async createBaseline(projectId: number, body: { label: string; description: string | null }): Promise<ProjectVersion> {
    const { data } = await api.post<ProjectVersion>(`/projects/${projectId}/versions/baseline`, body)
    return data
  },
  /** Chỉ lấy diff đã cắt gọn, không tải snapshot đầy đủ. */
  async diff(projectId: number, baseId: number, target: DiffTarget): Promise<VersionDiff> {
    const { data } = await api.get<VersionDiff>(`/projects/${projectId}/versions/${baseId}/diff/${target}`)
    return data
  },
  /** Phiên bản kèm snapshot đầy đủ; chỉ dùng khi thật cần (snapshot có thể lớn). */
  async withSnapshot(projectId: number, versionId: number): Promise<ProjectVersion> {
    const { data } = await api.get<ProjectVersion>(`/projects/${projectId}/versions/${versionId}`, { params: { include_snapshot: true } })
    return data
  },
  /** Xem trước khôi phục (chỉ PM): không ghi dữ liệu, trả về thay đổi, mục bỏ qua và preview_token. */
  async restorePreview(projectId: number, versionId: number): Promise<RestorePreview> {
    const { data } = await api.post<RestorePreview>(`/projects/${projectId}/versions/${versionId}/restore-preview`)
    return data
  },
  /** Áp dụng đúng bản xem trước; 409 `preview_outdated` nếu dữ liệu đã đổi hoặc token hết hạn. */
  async restore(projectId: number, versionId: number, previewToken: string): Promise<RestoreResult> {
    const { data } = await api.post<RestoreResult>(`/projects/${projectId}/versions/${versionId}/restore`, { preview_token: previewToken })
    return data
  },
}
