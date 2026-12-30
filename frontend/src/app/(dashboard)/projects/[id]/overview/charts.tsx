'use client'

import dynamic from 'next/dynamic'

/** Tách Recharts (~400KB) thành chunk riêng; `ssr: false` vì biểu đồ phải đo container. */
export const ProjectOverviewCharts = dynamic(
  () =>
    import('@/features/dashboard/components/ProjectOverviewCharts').then(
      (module) => module.ProjectOverviewCharts
    ),
  {
    ssr: false,
    loading: () => (
      <div className="grid gap-6 xl:grid-cols-3" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-[280px] animate-pulse rounded-xl border bg-muted/30" />
        ))}
      </div>
    ),
  }
)
