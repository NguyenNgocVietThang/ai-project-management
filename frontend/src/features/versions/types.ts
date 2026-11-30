/** Kiểu dữ liệu phiên bản dự án và kết quả so sánh (V1, V2). */
export type VersionEntity = 'phases' | 'sprints' | 'epics' | 'milestones' | 'tasks' | 'dependencies'

export const VERSION_ENTITIES: VersionEntity[] = ['phases', 'sprints', 'epics', 'milestones', 'tasks', 'dependencies']

export interface ProjectVersion {
  id: number
  project_id: number
  version_number: number
  label: string
  description: string | null
  is_baseline: boolean
  kind: string | null
  change_request_id: number | null
  created_by_id: number
  created_at: string
  schema_version: number | null
  counts: Partial<Record<VersionEntity, number>>
  snapshot?: Record<string, unknown> | null
}

export interface FieldChange {
  field: string
  old: unknown
  new: unknown
}

/** Bản tóm tắt gọn của một thực thể; dependency có thêm thông tin task trước/sau. */
export interface DiffItem {
  id: number | null
  name?: string | null
  predecessor_id?: number
  successor_id?: number
  predecessor_name?: string | null
  successor_name?: string | null
  dependency_type?: string | null
  lag_days?: number | null
  changes?: FieldChange[]
}

export interface EntityDiff {
  added: DiffItem[]
  removed: DiffItem[]
  changed: DiffItem[]
  truncated: boolean
}

export interface DiffCounts {
  added: number
  removed: number
  changed: number
}

export interface VersionDiff {
  project_id: number
  base: ProjectVersion
  target: ProjectVersion | null
  target_is_current: boolean
  entities: Record<VersionEntity, EntityDiff>
  summary: { by_entity: Record<VersionEntity, DiffCounts>; total: DiffCounts }
  truncated: boolean
}

/** `current` = so với hiện trạng dự án. */
export type DiffTarget = number | 'current'

/** Lý do backend bỏ qua một mục khi khôi phục có kiểm soát (B3). */
export type RestoreSkipReason =
  | 'task_done' | 'task_started' | 'task_new' | 'task_deleted'
  | 'entity_new' | 'entity_deleted' | 'would_create_cycle'

/** Id của dependency là cặp [task trước, task sau]; các thực thể khác dùng id số. */
export type RestoreEntityId = number | [number, number]

/** Một trường kế hoạch sẽ đổi; dependency dùng field `edge` (thêm/xóa cạnh) hoặc `lag_days`. */
export interface RestoreChange {
  entity: string
  id: RestoreEntityId
  field: string
  current: unknown
  restored: unknown
}

export interface RestoreSkip {
  entity: string
  id: RestoreEntityId
  reason: RestoreSkipReason | string
}

/** Kết quả xem trước: không ghi dữ liệu, kèm token để xác nhận đúng tập thay đổi này. */
export interface RestorePreview {
  changes: RestoreChange[]
  skipped: RestoreSkip[]
  preview_token: string
}

/** Kết quả khôi phục: đã áp dụng đúng tập thay đổi và lưu phiên bản "Trước khi khôi phục". */
export interface RestoreResult {
  changes: RestoreChange[]
  skipped: RestoreSkip[]
  pre_restore_version_id: number
}
