'use client'

import Link from 'next/link'
import { useFormatter, useTranslations } from 'next-intl'
import { cn } from '@/lib/utils'

export interface TimelineRow {
  id: number | string
  name: string
  /** Số ngày từ hôm nay tới hạn chót; âm nghĩa là đã trễ. */
  daysRemaining: number | null
  progressPercent: number
  href?: string
}

/**
 * Lịch trình dự án: mỗi dự án là một hàng, trục ngang tính từ hôm nay tới hạn chót xa nhất.
 * "Vạch hôm nay" (đường dọc màu mực + nhãn ngày) là chi tiết nhận diện riêng của sản phẩm.
 * Thanh nền là khoảng thời gian còn lại; phần tô mực bên trong là tỷ lệ hoàn thành.
 */
export function ProjectTimeline({ rows, today = new Date(), className }: { rows: TimelineRow[]; today?: Date; className?: string }) {
  const t = useTranslations('home')
  const format = useFormatter()
  const dated = rows.filter(r => r.daysRemaining !== null)
  if (dated.length === 0) return null

  // Miền trục: bao cả dự án đã trễ (bên trái vạch hôm nay) và hạn xa nhất, làm tròn lên theo tuần.
  const minDay = Math.min(0, ...dated.map(r => r.daysRemaining as number))
  const maxDay = Math.max(7, ...dated.map(r => r.daysRemaining as number))
  const span = Math.ceil((maxDay - minDay) / 7) * 7
  const pos = (day: number) => ((day - minDay) / span) * 100
  const todayPos = pos(0)

  // Mốc tuần trên trục: tối đa 4 nhãn, bỏ nhãn quá gần vạch hôm nay để không chồng chữ.
  const weeks = Math.max(1, span / 7)
  const step = Math.ceil(weeks / 4) * 7
  const ticks: number[] = []
  for (let d = Math.ceil(minDay / step) * step; d <= minDay + span; d += step) {
    if (Math.abs(pos(d) - todayPos) >= 12 && pos(d) <= 92) ticks.push(d)
  }
  const dateAt = (day: number) => format.dateTime(new Date(today.getTime() + day * 86_400_000), { day: 'numeric', month: 'short' })

  return (
    <section aria-labelledby="project-timeline-title" className={cn('surface p-4 sm:p-6', className)}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <h2 id="project-timeline-title" className="text-h4">{t('timeline')}</h2>
        <p className="text-caption text-muted-foreground">{t('timelineHint')}</p>
      </div>

      <div className="grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)_2.5rem] items-center gap-x-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)_3rem]">
        {/* Trục ngày phía trên */}
        <span aria-hidden="true" />
        <div aria-hidden="true" className="relative h-6 font-mono text-[11px] leading-4 text-muted-foreground">
          <span className="absolute inset-y-0 w-px bg-primary" style={{ left: `${todayPos}%` }} />
          {ticks.map(d => (
            <span key={d} className="absolute -translate-x-1/2 whitespace-nowrap tabular-nums" style={{ left: `${pos(d)}%` }}>{dateAt(d)}</span>
          ))}
        </div>
        <span aria-hidden="true" />

        {dated.map(row => {
          const end = row.daysRemaining as number
          const overdue = end < 0
          const from = Math.min(todayPos, pos(end))
          const width = Math.abs(pos(end) - todayPos)
          const progress = Math.min(100, Math.max(0, row.progressPercent))
          const label = overdue ? t('daysOverdue', { count: Math.abs(end) }) : t('daysLeft', { count: end })
          return (
            <div key={row.id} className="contents">
              <div className="min-w-0 py-2">
                {row.href
                  ? <Link href={row.href} className="block truncate text-body-sm transition-colors duration-150 hover:text-primary">{row.name}</Link>
                  : <span className="block truncate text-body-sm">{row.name}</span>}
                <span className={cn('block text-caption', overdue ? 'text-destructive' : 'text-muted-foreground')}>{label}</span>
              </div>
              <div className="relative min-h-10 self-stretch" role="img" aria-label={`${row.name}: ${label}, ${Math.round(progress)}%`}>
                {/* Lưới tuần mờ */}
                {ticks.map(d => <span key={d} aria-hidden="true" className="absolute inset-y-0 w-px bg-border/60" style={{ left: `${pos(d)}%` }} />)}
                <div
                  className={cn('absolute top-1/2 h-2 -translate-y-1/2 overflow-hidden rounded-sm', overdue ? 'bg-destructive/25' : 'bg-muted')}
                  style={{ left: `${from}%`, width: `max(${width}%, 4px)` }}
                >
                  <div className={cn('h-full', overdue ? 'bg-destructive' : 'bg-primary')} style={{ width: `${progress}%` }} />
                </div>
                {/* Đoạn vạch hôm nay của hàng này; các đoạn nối liền thành một đường */}
                <span aria-hidden="true" className="absolute inset-y-0 w-px bg-primary" style={{ left: `${todayPos}%` }} />
                {/* Mốc hạn chót */}
                <span aria-hidden="true" className={cn('absolute top-1/2 h-3 w-px -translate-y-1/2', overdue ? 'bg-destructive' : 'bg-foreground/60')} style={{ left: `${pos(end)}%` }} />
              </div>
              <span className="text-right font-mono text-body-sm tabular-nums text-muted-foreground">{Math.round(progress)}%</span>
            </div>
          )
        })}

        {/* Nhãn vạch hôm nay ở chân trục */}
        <span aria-hidden="true" />
        <div className="relative h-6" aria-hidden="true">
          <span className="absolute inset-y-0 h-2 w-px bg-primary" style={{ left: `${todayPos}%` }} />
          <span className={cn('absolute top-2 whitespace-nowrap', todayPos < 10 ? '' : '-translate-x-1/2')} style={{ left: `${todayPos}%` }}><span className="rounded-sm bg-primary px-1.5 font-mono text-[11px] leading-4 text-primary-foreground tabular-nums">
            {t('today')} {dateAt(0)}
          </span></span>
        </div>
        <span aria-hidden="true" />
      </div>
    </section>
  )
}
