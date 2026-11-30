import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import en from '../../../../messages/en.json'
import type { ProjectVersion, RestorePreview, VersionDiff } from '@/features/versions/types'
import { RestoreDialog } from './RestoreDialog'

// Dùng react-query thật và chỉ giả lập lớp HTTP, để kiểm tra đúng luồng xem trước -> xác nhận.
const mocks = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }))
vi.mock('@/services/api', () => ({ api: { get: mocks.get, post: mocks.post } }))

const PREVIEW_URL = '/projects/7/versions/3/restore-preview'
const RESTORE_URL = '/projects/7/versions/3/restore'

const version: ProjectVersion = {
  id: 3, project_id: 7, version_number: 2, label: 'Plan', description: null, is_baseline: true,
  kind: 'manual_baseline', change_request_id: null, created_by_id: 1, created_at: '2026-10-01T10:00:00Z',
  schema_version: 1, counts: {},
}

const emptyGroup = { added: [], removed: [], changed: [], truncated: false }
const zero = { added: 0, removed: 0, changed: 0 }
// Diff phiên bản -> hiện trạng chỉ dùng để tra tên thực thể theo id.
const diff: VersionDiff = {
  project_id: 7, base: version, target: null, target_is_current: true, truncated: false,
  entities: {
    phases: { ...emptyGroup, added: [{ id: 5, name: 'Phase new' }] },
    sprints: emptyGroup, epics: emptyGroup, milestones: emptyGroup, dependencies: emptyGroup,
    tasks: {
      added: [{ id: 13, name: 'Build' }],
      removed: [{ id: 12, name: 'Old task' }],
      changed: [{ id: 11, name: 'Design' }, { id: 14, name: 'Finished task' }, { id: 15, name: 'Running task' }],
      truncated: false,
    },
  },
  summary: { by_entity: { phases: zero, sprints: zero, epics: zero, milestones: zero, tasks: zero, dependencies: zero }, total: zero },
}

function preview(token: string, over: Partial<RestorePreview> = {}): RestorePreview {
  return {
    changes: [
      { entity: 'tasks', id: 11, field: 'due_date', current: '2026-02-10', restored: '2026-02-01' },
      { entity: 'dependencies', id: [11, 13], field: 'edge', current: null, restored: { dependency_type: 'FS', lag_days: 2 } },
    ],
    skipped: [],
    preview_token: token,
    ...over,
  }
}

function httpError(status: number, detail: unknown) {
  return Object.assign(new Error(`HTTP ${status}`), { response: { status, data: { detail } } })
}

function renderDialog() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
  const invalidate = vi.spyOn(client, 'invalidateQueries')
  const onClose = vi.fn()
  render(
    <QueryClientProvider client={client}>
      <NextIntlClientProvider locale="en" messages={en}>
        <RestoreDialog projectId={7} version={version} onClose={onClose} />
      </NextIntlClientProvider>
    </QueryClientProvider>
  )
  return { invalidate, onClose }
}

const previewCalls = () => mocks.post.mock.calls.filter(([url]) => url === PREVIEW_URL).length

beforeEach(() => {
  mocks.get.mockReset()
  mocks.post.mockReset()
  // Diff phục vụ tra tên; snapshot chỉ được gọi khi diff thiếu tên.
  mocks.get.mockImplementation((url: string) => Promise.resolve({
    data: url.includes('/diff/') ? diff : { ...version, snapshot: { sprints: [{ id: 8, name: 'Sprint 1' }] } },
  }))
})

const snapshotCalls = () => mocks.get.mock.calls.filter(([url]) => url === '/projects/7/versions/3').length

describe('RestoreDialog', () => {
  it('mở hộp thoại thì gọi restore-preview và hiển thị bảng thay đổi', async () => {
    mocks.post.mockResolvedValueOnce({ data: preview('tok-1') })
    renderDialog()
    expect(mocks.post).toHaveBeenCalledWith(PREVIEW_URL)
    expect(await screen.findByRole('heading', { name: '2 changes will be applied' })).toBeInTheDocument()
    const rows = within(screen.getByRole('table')).getAllByRole('row')
    // Hàng tiêu đề + 2 hàng thay đổi.
    expect(rows).toHaveLength(3)
    expect(within(rows[1]).getByText('Design')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Due date')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Feb 10, 2026 → Feb 1, 2026')).toBeInTheDocument()
    expect(within(rows[2]).getByText('Design -> Build')).toBeInTheDocument()
    expect(within(rows[2]).getByText('No dependency → FS, lag 2 d')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm restore' })).toBeEnabled()
    // Diff đã đủ tên nên không tải snapshot.
    expect(snapshotCalls()).toBe(0)
  })

  it('liệt kê mục bị bỏ qua kèm lý do dễ hiểu', async () => {
    mocks.post.mockResolvedValueOnce({
      data: preview('tok-1', {
        skipped: [
          { entity: 'tasks', id: 14, reason: 'task_done' },
          { entity: 'tasks', id: 15, reason: 'task_started' },
          { entity: 'tasks', id: 13, reason: 'task_new' },
          { entity: 'tasks', id: 12, reason: 'task_deleted' },
          { entity: 'phases', id: 5, reason: 'entity_new' },
          { entity: 'sprints', id: 8, reason: 'entity_deleted' },
          { entity: 'dependencies', id: [12, 11], reason: 'task_deleted' },
          { entity: 'dependencies', id: [13, 11], reason: 'would_create_cycle' },
        ],
      }),
    })
    renderDialog()
    expect(await screen.findByRole('heading', { name: '8 items kept as is' })).toBeInTheDocument()
    // Sprint 8 không có trong diff nên tên lấy từ snapshot của phiên bản.
    expect(await screen.findByText('Sprint 1')).toBeInTheDocument()
    expect(mocks.get).toHaveBeenCalledWith('/projects/7/versions/3', { params: { include_snapshot: true } })
    const items = screen.getAllByRole('listitem').map((item) => item.textContent)
    expect(items).toEqual([
      'Finished task (Task): task is already done, so its plan is kept',
      'Running task (Task): task has already started, so its plan is kept',
      'Build (Task): task was added after this version, so it is kept',
      'Old task (Task): task was deleted after this version and will not be recreated',
      'Phase new (Phase): added after this version, so it is kept',
      'Sprint 1 (Sprint): deleted after this version and will not be recreated',
      'Old task -> Design (Dependency): one of the linked tasks no longer exists',
      'Build -> Design (Dependency): restoring this dependency would create a cycle',
    ])
  })

  it('xác nhận gửi preview_token, báo đã tạo phiên bản "Before restore" và làm mới dữ liệu', async () => {
    mocks.post
      .mockResolvedValueOnce({ data: preview('tok-1') })
      .mockResolvedValueOnce({ data: { changes: preview('tok-1').changes, skipped: [], pre_restore_version_id: 20 } })
    const { invalidate } = renderDialog()
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm restore' }))
    expect(mocks.post).toHaveBeenLastCalledWith(RESTORE_URL, { preview_token: 'tok-1' })
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent('Restored 2 changes from v2.')
    expect(status).toHaveTextContent('"Before restore"')
    // Phiên bản, task (gồm CPM/Gantt) và chi tiết dự án đều được làm mới.
    const keys = invalidate.mock.calls.map(([filters]) => JSON.stringify(filters?.queryKey))
    expect(keys).toEqual(expect.arrayContaining([
      JSON.stringify(['project-versions', 7]),
      JSON.stringify(['tasks', 'project', 7]),
      JSON.stringify(['projects', 'detail', 7]),
    ]))
    // Không xem trước lại sau khi đã áp dụng.
    expect(previewCalls()).toBe(1)
  })

  it('409 preview_outdated: báo dữ liệu đã đổi, xem trước lại rồi xác nhận bằng token mới', async () => {
    mocks.post
      .mockResolvedValueOnce({ data: preview('tok-1') })
      .mockRejectedValueOnce(httpError(409, 'preview_outdated'))
      .mockResolvedValueOnce({ data: preview('tok-2') })
      .mockResolvedValueOnce({ data: { changes: [], skipped: [], pre_restore_version_id: 21 } })
    renderDialog()
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm restore' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('The project data changed after this preview')
    expect(screen.getByRole('button', { name: 'Confirm restore' })).toBeDisabled()

    const diffCalls = mocks.get.mock.calls.length
    await userEvent.click(screen.getByRole('button', { name: 'Preview again' }))
    await waitFor(() => expect(previewCalls()).toBe(2))
    // Diff dùng để tra tên cũng được tải lại, để mục vừa đổi không hiện dạng #id.
    await waitFor(() => expect(mocks.get.mock.calls.length).toBeGreaterThan(diffCalls))
    const confirm = await screen.findByRole('button', { name: 'Confirm restore' })
    await waitFor(() => expect(confirm).toBeEnabled())
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()

    await userEvent.click(confirm)
    expect(mocks.post).toHaveBeenLastCalledWith(RESTORE_URL, { preview_token: 'tok-2' })
    expect(await screen.findByRole('status')).toBeInTheDocument()
  })

  it('422 restore_max_changes_exceeded: báo vượt giới hạn', async () => {
    mocks.post
      .mockResolvedValueOnce({ data: preview('tok-1') })
      .mockRejectedValueOnce(httpError(422, 'restore_max_changes_exceeded'))
    renderDialog()
    await userEvent.click(await screen.findByRole('button', { name: 'Confirm restore' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Too many changes to restore at once')
    expect(screen.getByRole('button', { name: 'Confirm restore' })).toBeDisabled()
  })

  it('không có thay đổi thì không cho xác nhận', async () => {
    mocks.post.mockResolvedValueOnce({ data: preview('tok-1', { changes: [] }) })
    renderDialog()
    expect(await screen.findByText('The planning fields already match v2. Nothing to restore')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirm restore' })).toBeDisabled()
  })

  it('hủy thì đóng mà không gọi restore', async () => {
    mocks.post.mockResolvedValueOnce({ data: preview('tok-1') })
    const { onClose } = renderDialog()
    await screen.findByRole('table')
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onClose).toHaveBeenCalled()
    expect(mocks.post).not.toHaveBeenCalledWith(RESTORE_URL, expect.anything())
  })
})
