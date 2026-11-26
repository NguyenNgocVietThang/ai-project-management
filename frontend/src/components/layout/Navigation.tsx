'use client'

import { useTranslations } from 'next-intl'
import { Bell, Briefcase, FolderKanban, LayoutDashboard, LineChart, ShieldCheck, User } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Modal } from '@/components/common/Modal'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { FireworksToggle } from '@/components/background/FireworksToggle'
import { LanguageToggle } from './LanguageToggle'
import { cn } from '@/lib/utils'

// Liên kết chia nhóm để sidebar có phân cấp rõ: công việc chính / cá nhân / nhà đầu tư / quản trị.
const GROUPS = [
  {
    key: 'groupWorkspace',
    audience: 'all',
    links: [
      { href: '/dashboard', key: 'dashboard', Icon: LayoutDashboard },
      { href: '/portfolios', key: 'portfolios', Icon: Briefcase },
      { href: '/projects', key: 'projects', Icon: FolderKanban },
    ],
  },
  {
    key: 'groupPersonal',
    audience: 'all',
    links: [
      { href: '/notifications', key: 'notifications', Icon: Bell },
      { href: '/profile', key: 'profile', Icon: User },
    ],
  },
  {
    key: 'groupInvestor',
    audience: 'investor',
    links: [{ href: '/investor', key: 'investor', Icon: LineChart }],
  },
  {
    key: 'groupAdmin',
    audience: 'admin',
    links: [{ href: '/admin', key: 'admin', Icon: ShieldCheck }],
  },
] as const

export function MainNav({ isAdmin, isInvestor = false, onNavigate, collapsed = false }: { isAdmin: boolean; isInvestor?: boolean; onNavigate?: () => void; collapsed?: boolean }) {
  const pathname = usePathname()
  const t = useTranslations('nav')
  // Nhóm hiện theo đối tượng; backend vẫn kiểm tra quyền ở từng API.
  const visible = (audience: 'all' | 'admin' | 'investor') =>
    audience === 'all' || (audience === 'admin' && isAdmin) || (audience === 'investor' && isInvestor)
  return (
    <nav aria-label={t('mainNavigation')} className="flex flex-col gap-6">
      {GROUPS.filter(group => visible(group.audience)).map(group => (
        <div key={group.key}>
          <p className={cn('mb-2 px-3 text-caption text-muted-foreground', collapsed && 'sr-only')}>{t(group.key)}</p>
          <ul className="flex flex-col gap-0.5">
            {group.links.map(({ href, key, Icon }) => {
              const active = pathname === href || pathname.startsWith(`${href}/`)
              return (
                <li key={href}>
                  <Link
                    href={href}
                    onClick={onNavigate}
                    aria-current={active ? 'page' : undefined}
                    title={collapsed ? t(key) : undefined}
                    className={cn(
                      'group relative flex h-9 items-center gap-2.5 rounded-lg px-3 text-body-sm transition-colors duration-150',
                      collapsed && 'justify-center px-0',
                      // Mục đang mở: bậc nền raised + viền mảnh, không cần màu nhấn.
                      active
                        ? 'bg-accent font-medium text-foreground shadow-[inset_0_0_0_1px_hsl(var(--border))]'
                        : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                    )}
                  >
                    <Icon className={cn('h-4 w-4 shrink-0', active ? 'text-foreground' : 'text-muted-foreground')} strokeWidth={1.5} aria-hidden="true" />
                    <span className={collapsed ? 'sr-only' : undefined}>{t(key)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}

export function MobileNav({ open, isAdmin, isInvestor = false, onClose }: { open: boolean; isAdmin: boolean; isInvestor?: boolean; onClose: () => void }) {
  const t = useTranslations('nav')
  const ts = useTranslations('shell')
  return <Modal open={open} onClose={onClose} title={t('mainNavigation')} className="max-w-sm">
    <MainNav isAdmin={isAdmin} isInvestor={isInvestor} onNavigate={onClose} />
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-6">
      <LanguageToggle />
      <div className="flex items-center gap-2">
        <FireworksToggle label={ts('fireworks')} reducedMotionHint={ts('fireworksReducedMotion')} />
        <ThemeToggle />
      </div>
    </div>
  </Modal>
}
