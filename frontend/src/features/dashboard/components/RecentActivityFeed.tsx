'use client'

/**
 * RecentActivityFeed – dòng thời gian các sự kiện audit log mới nhất
 */
import { formatDistanceToNow, parseISO } from 'date-fns'
import { useLocale, useTranslations } from 'next-intl'
import { vi, enUS } from 'date-fns/locale'
import { useState } from 'react'
import { Card, CardTitle } from '@/components/ui/Card'
import { localizeActivityAction, localizeEntityType, localizeSystemText } from '@/i18n/systemMessages'
import type { RecentActivityItem } from '@/features/dashboard/types/dashboard.types'

// Số dòng hiển thị trước khi bấm "Xem tất cả"
const PREVIEW_COUNT = 8

function timeAgo(dateStr: string, locale: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true, locale: locale === 'vi' ? vi : enUS })
  } catch {
    return dateStr
  }
}

function ActivityRow({ item }: { item: RecentActivityItem }) {
  const locale = useLocale()
  const t = useTranslations('home')
  const ts = useTranslations('systemUi')
  return (
    <li className="flex gap-3 py-3">
      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-muted-foreground/60" />
      <div className="min-w-0">
        <p className="break-words text-body-sm text-foreground">
          {item.description ? localizeSystemText(item.description, ts, locale) : localizeActivityAction(item.action, ts, locale)}
        </p>
        <p className="mt-0.5 text-caption text-muted-foreground">
          {item.actor_name ?? t('system')}
          {' · '}
          <span>{localizeEntityType(item.entity_type, ts)}</span>{item.entity_id !== null && <span className="font-mono tabular-nums"> #{item.entity_id}</span>}
          {' · '}
          {timeAgo(item.created_at, locale)}
        </p>
      </div>
    </li>
  )
}

interface RecentActivityFeedProps {
  items: RecentActivityItem[]
}

export function RecentActivityFeed({ items }: RecentActivityFeedProps) {
  const t = useTranslations('home')
  const [expanded, setExpanded] = useState(false)
  const visible = expanded ? items : items.slice(0, PREVIEW_COUNT)
  return (
    <Card as="section" flush className="overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
        <CardTitle>{t('activity')}</CardTitle>
        <span className="font-mono text-caption tabular-nums text-muted-foreground">{items.length}</span>
      </div>
      <div className="px-4 py-1 sm:px-6">
        {items.length === 0 ? (
          <p className="py-8 text-center text-body-sm text-muted-foreground">{t('noActivity')}</p>
        ) : (
          <ul className="divide-y">
            {visible.map((item) => (
              <ActivityRow key={item.id} item={item} />
            ))}
          </ul>
        )}
      </div>
      {items.length > PREVIEW_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded(v => !v)}
          aria-expanded={expanded}
          className="w-full border-t px-4 py-3 text-left text-body-sm text-muted-foreground transition-colors duration-150 hover:bg-accent/60 hover:text-foreground sm:px-6"
        >
          {expanded ? t('showLess') : t('showAll', { count: items.length })}
        </button>
      )}
    </Card>
  )
}
