'use client'

import { useLocale, useTranslations } from 'next-intl'
import { AlertTriangle, CheckCircle2, RefreshCw, RotateCcw } from 'lucide-react'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'
import { ErrorState, LoadingState } from '@/components/common/PageState'
import { formatDate } from '@/lib/format'
import { useRestorePreview, useRestoreVersion, useVersionDiff, useVersionSnapshot } from '@/features/versions/hooks/useVersions'
import type { ProjectVersion, RestoreChange, RestoreEntityId, RestoreSkip, VersionDiff } from '@/features/versions/types'
import { useApiErrorMessage } from '@/i18n/useApiErrorMessage'

interface RestoreDialogProps {
  projectId: number
  version: ProjectVersion
  onClose: () => void
}

type RestoreErrorKind = 'outdated' | 'limit' | 'other'

/** Phân loại lỗi khôi phục theo mã backend trả về trong `detail`. */
function restoreErrorKind(error: unknown): RestoreErrorKind {
  const response = (error as { response?: { status?: number; data?: { detail?: unknown } } } | null)?.response
  if (response?.status === 409 && response.data?.detail === 'preview_outdated') return 'outdated'
  if (response?.status === 422 && response.data?.detail === 'restore_max_changes_exceeded') return 'limit'
  return 'other'
}

function isUnsupportedSnapshot(error: unknown): boolean {
  const response = (error as { response?: { status?: number; data?: { detail?: unknown } } } | null)?.response
  return response?.status === 422 && response.data?.detail === 'Unsupported snapshot schema version'
}

/**
 * Bảng tra tên thực thể theo id. API khôi phục chỉ trả id, nên lấy tên từ diff phiên bản -> hiện trạng
 * (mục đổi trường ở `changed`, mục mới ở `added`, mục đã xóa ở `removed`), bổ sung từ snapshot của
 * phiên bản cho các mục không đổi trường nào (ví dụ task đã bắt đầu). Không có tên thì hiện `#id`.
 */
function buildNames(diff: VersionDiff | undefined, snapshot: Record<string, unknown> | null | undefined) {
  const names = new Map<string, string>()
  if (snapshot) {
    for (const [entity, rows] of Object.entries(snapshot)) {
      if (!Array.isArray(rows)) continue
      for (const row of rows as { id?: unknown; name?: unknown }[]) {
        if (typeof row?.id === 'number' && typeof row.name === 'string' && row.name) names.set(`${entity}:${row.id}`, row.name)
      }
    }
  }
  if (diff) {
    for (const [entity, group] of Object.entries(diff.entities)) {
      if (entity === 'dependencies' || !group) continue
      for (const item of [...group.added, ...group.removed, ...group.changed]) {
        if (item.id !== null && item.name) names.set(`${entity}:${item.id}`, item.name)
      }
    }
  }
  return names
}

/** Các khóa `entity:id` cần tên; dependency cần tên của hai task hai đầu. */
function referencedKeys(items: { entity: string; id: RestoreEntityId }[]) {
  return items.flatMap(({ entity, id }) => (Array.isArray(id) ? id.map((taskId) => `tasks:${taskId}`) : [`${entity}:${id}`]))
}

export function RestoreDialog({ projectId, version, onClose }: RestoreDialogProps) {
  const locale = useLocale()
  const getApiErrorMessage = useApiErrorMessage()
  const t = useTranslations('versions')
  const number = version.version_number
  const preview = useRestorePreview(projectId, version.id)
  const restore = useRestoreVersion(projectId)
  const diff = useVersionDiff(projectId, version.id, 'current')
  // Chỉ tải snapshot (có thể lớn) khi diff đã về mà vẫn thiếu tên cho một mục nào đó.
  const diffNames = buildNames(diff.data, null)
  const missingName = Boolean(preview.data) && !diff.isLoading && !diff.isFetching
    && referencedKeys([...(preview.data?.changes ?? []), ...(preview.data?.skipped ?? [])]).some((key) => !diffNames.has(key))
  const snapshot = useVersionSnapshot(projectId, version.id, missingName)
  const names = buildNames(diff.data, snapshot.data?.snapshot)
  const nameOf = (entity: string, id: number) => names.get(`${entity}:${id}`) ?? `#${id}`
  const empty = t('emptyValue')

  const entityName = (entity: string, id: RestoreEntityId) =>
    Array.isArray(id)
      ? t('dependencyLabel', { predecessor: nameOf('tasks', id[0]), successor: nameOf('tasks', id[1]) })
      : nameOf(entity, id)
  const entityType = (entity: string) => (t.has(`restore.entityTypes.${entity}`) ? t(`restore.entityTypes.${entity}`) : entity)
  const fieldLabel = (field: string) => (t.has(`restore.fields.${field}`) ? t(`restore.fields.${field}`) : field)

  const formatValue = (field: string, value: unknown): string => {
    if (field === 'edge') {
      if (value === null || typeof value !== 'object') return t('restore.noEdge')
      const edge = value as { dependency_type?: string | null; lag_days?: number | null }
      return `${edge.dependency_type ?? ''}, ${t('lagDays', { days: edge.lag_days ?? 0 })}`
    }
    if (value === null || value === undefined || value === '') return empty
    if (field.endsWith('_date') && typeof value === 'string') return formatDate(value, locale)
    if (field === 'estimated_hours') return t('restore.hours', { hours: Number(value) })
    if (field === 'lag_days') return t('lagDays', { days: Number(value) })
    return typeof value === 'object' ? JSON.stringify(value) : String(value)
  }

  const skipReason = (skip: RestoreSkip) => {
    // Dependency bị bỏ qua vì một trong hai task không còn: diễn đạt riêng cho dễ hiểu.
    const key = skip.entity === 'dependencies' && skip.reason === 'task_deleted' ? 'dependency_task_deleted' : skip.reason
    return t.has(`restore.skipReasons.${key}`) ? t(`restore.skipReasons.${key}`) : skip.reason
  }

  const errorKind = restore.isError ? restoreErrorKind(restore.error) : null
  const result = restore.data
  const data = preview.data
  const busy = preview.isFetching || restore.isPending

  const confirm = () => {
    if (!data) return
    restore.mutate({ versionId: version.id, previewToken: data.preview_token })
  }

  // Dữ liệu đã đổi hoặc token hết hạn: bỏ lỗi cũ, lấy bản xem trước mới kèm token mới và tải lại
  // diff để tra được tên các mục vừa thay đổi.
  const previewAgain = () => {
    restore.reset()
    void preview.refetch()
    void diff.refetch()
  }

  return (
    <Modal open onClose={onClose} title={t('restore.title', { number })} description={t('restore.description')} className="max-w-3xl">
      {result ? (
        <div className="space-y-3">
          <div role="status" className="space-y-1 rounded-lg border border-success/25 bg-success-soft p-3 text-body-sm text-foreground">
            <p className="flex items-start gap-2 font-medium">
              <span className="flex h-5 shrink-0 items-center" aria-hidden="true"><CheckCircle2 className="h-4 w-4 text-success" /></span>
              {t('restore.done', { count: result.changes.length, number })}
            </p>
            <p className="pl-6">{t('restore.preRestoreSaved')}</p>
            {result.skipped.length > 0 && <p className="pl-6">{t('restore.doneSkipped', { count: result.skipped.length })}</p>}
          </div>
          <div className="flex justify-end">
            <Button type="button" fullWidth={false} className="w-full sm:w-auto" onClick={onClose}>{t('restore.close')}</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {preview.isFetching ? (
            <LoadingState variant="inline" label={t('restore.loadingPreview')} />
          ) : preview.isError ? (
            <ErrorState
              message={isUnsupportedSnapshot(preview.error) ? t('restore.unsupportedSnapshot') : getApiErrorMessage(preview.error, t('restore.previewError'))}
              onRetry={() => void preview.refetch()}
            />
          ) : data ? (
            <>
              <section aria-labelledby="restore-changes" className="space-y-2">
                <h3 id="restore-changes" className="text-body-sm font-medium text-foreground">
                  {t('restore.changesHeading', { count: data.changes.length })}
                </h3>
                {data.changes.length === 0 ? (
                  <p className="rounded-lg border border-dashed bg-muted/30 p-3 text-body-sm text-muted-foreground">{t('restore.noChanges', { number })}</p>
                ) : (
                  <div className="max-h-[40vh] overflow-y-auto rounded-xl border">
                    {/* Dưới sm, mỗi hàng xếp thành khối để đọc được ở bề rộng 375px; tiêu đề cột chỉ còn cho trình đọc màn hình. */}
                    <table className="w-full text-left text-body-sm max-sm:block">
                      <thead className="bg-muted/50 text-caption text-muted-foreground max-sm:sr-only">
                        <tr>
                          <th scope="col" className="px-3 py-2 font-medium">{t('restore.columns.entity')}</th>
                          <th scope="col" className="px-3 py-2 font-medium">{t('restore.columns.field')}</th>
                          <th scope="col" className="px-3 py-2 font-medium">{t('restore.columns.values')}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y max-sm:block">
                        {data.changes.map((change: RestoreChange) => (
                          <tr key={`${change.entity}-${String(change.id)}-${change.field}`} className="align-top max-sm:block max-sm:px-3 max-sm:py-2">
                            <td className="px-3 py-2 max-sm:block max-sm:p-0">
                              <span className="block break-words font-medium text-foreground">{entityName(change.entity, change.id)}</span>
                              <span className="block text-caption text-muted-foreground">{entityType(change.entity)}</span>
                            </td>
                            <td className="px-3 py-2 text-muted-foreground max-sm:inline max-sm:p-0 max-sm:after:content-[':_']">{fieldLabel(change.field)}</td>
                            <td className="px-3 py-2 tabular-nums text-foreground max-sm:inline max-sm:p-0">
                              {t('restore.valueChange', { current: formatValue(change.field, change.current), restored: formatValue(change.field, change.restored) })}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>

              {data.skipped.length > 0 && (
                <section aria-labelledby="restore-skipped" className="space-y-2">
                  <h3 id="restore-skipped" className="text-body-sm font-medium text-foreground">
                    {t('restore.skippedHeading', { count: data.skipped.length })}
                  </h3>
                  <ul className="max-h-[30vh] space-y-1 overflow-y-auto rounded-xl border bg-muted/30 p-3 text-body-sm">
                    {data.skipped.map((skip) => (
                      <li key={`${skip.entity}-${String(skip.id)}-${skip.reason}`} className="break-words">
                        <span className="font-medium text-foreground">{entityName(skip.entity, skip.id)}</span>
                        <span className="text-muted-foreground"> ({entityType(skip.entity)}): {skipReason(skip)}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          ) : null}

          {errorKind === 'outdated' && (
            <div role="alert" className="flex flex-col gap-3 rounded-lg border border-warning/25 bg-warning-soft p-3 text-body-sm text-foreground sm:flex-row sm:items-center sm:justify-between">
              <p className="flex items-start gap-2">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" aria-hidden="true" />
                {t('restore.outdated')}
              </p>
              <Button type="button" variant="outline" size="sm" fullWidth={false} className="w-full shrink-0 sm:w-auto" onClick={previewAgain}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t('restore.previewAgain')}
              </Button>
            </div>
          )}
          {errorKind === 'limit' && (
            <p role="alert" className="text-body-sm text-destructive">{t('restore.limitExceeded')}</p>
          )}
          {errorKind === 'other' && (
            <p role="alert" className="text-body-sm text-destructive">{getApiErrorMessage(restore.error, t('restore.error'))}</p>
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" fullWidth={false} className="w-full sm:w-auto" onClick={onClose} disabled={restore.isPending}>{t('restore.cancel')}</Button>
            <Button
              type="button"
              variant="destructive"
              fullWidth={false}
              className="w-full sm:w-auto"
              onClick={confirm}
              isLoading={restore.isPending}
              disabled={busy || !data || data.changes.length === 0 || errorKind === 'outdated' || errorKind === 'limit'}
            >
              {!restore.isPending && <RotateCcw className="h-4 w-4" aria-hidden="true" />}
              {t('restore.confirm')}
            </Button>
          </div>
        </div>
      )}
    </Modal>
  )
}
