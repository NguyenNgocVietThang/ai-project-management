'use client'

import { ArrowRight } from 'lucide-react'
import { useFormatter, useTranslations } from 'next-intl'
import { ButtonLink } from '@/components/common/Button'
import { ErrorState } from '@/components/common/PageState'
import { SectionHeader } from '@/components/ui/PageHeader'
import { SkeletonCard, SkeletonPageHeader, SkeletonRegion, SkeletonStatGrid } from '@/components/ui/Skeleton'
import { ActiveProjectsGrid } from '@/features/dashboard/components/ActiveProjectsGrid'
import { ProjectTimeline } from '@/features/dashboard/components/ProjectTimeline'
import { MyTasksList } from '@/features/dashboard/components/MyTasksList'
import { RecentActivityFeed } from '@/features/dashboard/components/RecentActivityFeed'
import { StatsRow } from '@/features/dashboard/components/StatsRow'
import { useDashboardSummary } from '@/features/dashboard/hooks/useDashboard'
import { useApiErrorMessage } from '@/i18n/useApiErrorMessage'

export default function DashboardPage() {
  const getApiErrorMessage = useApiErrorMessage()
  const { data, isLoading, isError, error, refetch } = useDashboardSummary()
  const t = useTranslations('home')
  const tc = useTranslations('common')
  const format = useFormatter()
  const now = new Date()

  // Khung xương có cùng bố cục với trang thật: đầu trang, 4 chỉ số, lưới dự án.
  if (isLoading) {
    return (
      <SkeletonRegion label={t('loading')} className="space-y-8">
        <SkeletonPageHeader />
        <SkeletonStatGrid />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map(i => <SkeletonCard key={i} />)}
        </div>
      </SkeletonRegion>
    )
  }

  if (isError || !data) {
    return <ErrorState message={getApiErrorMessage(error)} onRetry={() => void refetch()} retryLabel={tc('retry')} />
  }

  return (
    <div className="space-y-8">
      {/* Tiêu đề nêu ngữ cảnh (tên trang + ngày), không chào hỏi */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-h1">{t('title')}</h1>
          <p className="mt-1 text-body-sm text-muted-foreground">
            {format.dateTime(now, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
        <ButtonLink href="/portfolios" variant="outline">{t('viewPortfolios')}</ButtonLink>
      </header>

      <StatsRow stats={data.stats} />

      <ProjectTimeline
        today={now}
        rows={data.active_projects.map(p => ({
          id: p.id,
          name: p.name,
          daysRemaining: p.days_remaining,
          progressPercent: p.progress_percent,
          href: `/projects/${p.id}/overview`,
        }))}
      />

      <section aria-labelledby="active-projects-title">
        <SectionHeader
          id="active-projects-title"
          title={t('projects')}
          description={t('projectSubtitle')}
          action={
            <ButtonLink href="/projects" variant="ghost">
              {t('viewProjects')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          }
        />
        <ActiveProjectsGrid projects={data.active_projects} />
      </section>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <MyTasksList tasks={data.my_tasks} />
        <RecentActivityFeed items={data.recent_activity} />
      </div>
    </div>
  )
}
