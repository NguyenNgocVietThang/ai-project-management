import { Layers } from 'lucide-react'
import { useTranslations } from 'next-intl'

// Logo phẳng: glyph một màu trên nền bậc raised, wordmark bằng font giao diện.
export function Brand({ compact = false, markOnly = false }: { compact?: boolean; markOnly?: boolean }) {
  const t = useTranslations('shell')
  return <div className="flex min-w-0 items-center gap-3">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-accent text-primary"><Layers className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" /></span>
    {!markOnly && <span className={compact ? 'hidden sm:block' : ''}>
      <span className="block text-body font-medium leading-5">AI Project</span>
      <span className="block whitespace-nowrap text-caption text-muted-foreground">{t('brandSubtitle')}</span>
    </span>}
  </div>
}
