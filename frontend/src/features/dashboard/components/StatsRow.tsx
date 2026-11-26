'use client'

import { useFormatter, useTranslations } from 'next-intl'
import type { UserDashboardStats } from '@/features/dashboard/types/dashboard.types'
import { cn } from '@/lib/utils'

/** Hàng 4 chỉ số: nhãn + con số, không icon trang trí; số quá hạn > 0 chuyển sang tông destructive. */
export function StatsRow({ stats }: { stats: UserDashboardStats }) {
  const t = useTranslations('home')
  const f = useFormatter()
  const metrics = [
    { label: t('projects'), value: stats.active_projects, unit: '', danger: false },
    { label: t('tasks'), value: stats.total_tasks, unit: '', danger: false },
    { label: t('overdue'), value: stats.overdue_tasks, unit: '', danger: stats.overdue_tasks > 0 },
    { label: t('hours'), value: stats.hours_this_week, unit: t('hoursUnit'), danger: false },
  ]
  return (
    <dl className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card xl:grid-cols-4">
      {metrics.map(({ label, value, unit, danger }) => (
        <div key={label} className="border-border p-4 odd:border-r sm:p-6 xl:border-r xl:last:border-r-0 [&:nth-child(-n+2)]:border-b xl:[&:nth-child(-n+2)]:border-b-0">
          <dt className="text-body-sm text-muted-foreground">{label}</dt>
          <dd className={cn('mt-2 font-mono text-[2rem] font-medium leading-10 tabular-nums', danger && 'text-destructive')}>
            {f.number(value, { maximumFractionDigits: 1 })}
            {unit && <span className="ml-1.5 font-sans text-body-sm font-normal text-muted-foreground">{unit}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
