'use client'

import { useTranslations } from 'next-intl'

import { ProjectTimeline } from '@/features/dashboard/components/ProjectTimeline'
import { Brand } from '@/components/layout/Brand'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { LanguageToggle } from '@/components/layout/LanguageToggle'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Skeleton, SkeletonRegion } from '@/components/ui/Skeleton'
import { useAuthStore } from '@/store/authStore'
import { FireworksToggle } from '@/components/background/FireworksToggle'

/** Khung xương của cột form xác thực, hiển thị trong lúc store đăng nhập đang hydrate. */
function AuthLoadingSkeleton() {
  const tAccount = useTranslations('accountUi')
  return (
    <SkeletonRegion label={tAccount('loading')} className="flex min-h-dvh items-center justify-center bg-background/80 px-4">
      <div className="w-full max-w-sm space-y-6">
        <Skeleton className="h-10 w-36" />
        <div className="space-y-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-full" />
        </div>
        <div className="space-y-4">
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </div>
    </SkeletonRegion>
  )
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const tAccount = useTranslations('accountUi')
  const router = useRouter()
  const t = useTranslations('authIntro')
  const ts = useTranslations('shell')
  const pathname = usePathname()
  const [isClient, setIsClient] = useState(false)
  const hasHydrated = useAuthStore((s) => s.hasHydrated)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated())
  const isVerificationRoute = pathname === '/verify-email'

  useEffect(() => {
    setIsClient(true)
    useAuthStore.setState({ hasHydrated: true })
  }, [])

  useEffect(() => {
    if ((hasHydrated || isClient) && isAuthenticated && !isVerificationRoute) {
      router.replace('/dashboard')
    }
  }, [hasHydrated, isClient, isAuthenticated, isVerificationRoute, router])

  // Các liên kết xác minh là công khai và phải render được ngay cả khi browser storage
  // không khả dụng hoặc vẫn đang hydrate (ví dụ, khi mở từ một email client).
  if (!isVerificationRoute && (!isClient || isAuthenticated)) {
    return <AuthLoadingSkeleton />
  }

  return (
    <div className="min-h-dvh p-3 sm:p-5 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100dvh-3rem)] max-w-[1600px] overflow-hidden rounded-xl border border-border/70 bg-card lg:grid-cols-[1.1fr_1fr]">
        {/* Cột giới thiệu: chữ trên nền phẳng + bản xem trước lịch trình (đúng thứ sản phẩm tạo ra) */}
        <aside className="relative hidden flex-col justify-between border-r bg-background p-10 lg:flex xl:p-14">
          <Brand />
          <div className="my-12 max-w-xl">
            <p className="mb-4 text-body-sm text-muted-foreground">{t('eyebrow')}</p>
            <p className="text-4xl font-medium leading-[1.15] xl:text-5xl">{t('title')}</p>
            <p className="mt-6 max-w-md text-lead text-muted-foreground">{t('description')}</p>
            <div className="mt-10" aria-label={t('previewLabel')} role="figure">
              <ProjectTimeline
                rows={[
                  { id: 1, name: t('sample1'), daysRemaining: 62, progressPercent: 15 },
                  { id: 2, name: t('sample2'), daysRemaining: 21, progressPercent: 58 },
                  { id: 3, name: t('sample3'), daysRemaining: -4, progressPercent: 86 },
                ]}
              />
            </div>
          </div>
          <div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 border-t pt-6 text-body-sm text-muted-foreground">
              {(['step1', 'step2', 'step3'] as const).map(step => <li key={step}>{t(step)}</li>)}
            </ul>
            <p className="mt-4 text-caption text-muted-foreground">{t('footer')}</p>
          </div>
        </aside>
        <main className="relative flex flex-col bg-card px-5 py-5 sm:px-10 lg:px-12 xl:px-16">
          <div className="flex flex-wrap items-center justify-end gap-3">
            <LanguageToggle />
            <FireworksToggle label={ts('fireworks')} reducedMotionHint={ts('fireworksReducedMotion')} />
            <ThemeToggle />
          </div>
          <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
            <div className="mb-8 lg:hidden"><Brand /></div>
            {children}
          </div>
          <p className="text-center text-caption text-muted-foreground">{tAccount('aIProjectPlanningPortfolioManagement')}</p>
        </main>
      </div>
    </div>
  )
}
