import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface RevealTextProps {
  text: string
  as?: 'h1' | 'h2' | 'p' | 'span'
  className?: string
  /** Giữ để tương thích API cũ; không còn hiệu ứng theo từng từ. */
  delay?: number
  stagger?: number
  suffix?: ReactNode
}

/** Tiêu đề tĩnh. Trước đây chữ bay lên theo từng từ; nay bỏ để tiêu đề đọc được ngay. */
export function RevealText({ text, as: Tag = 'h1', className, suffix }: RevealTextProps) {
  return <Tag className={className}>{text}{suffix}</Tag>
}

/**
 * Khối nội dung xuất hiện một lần bằng fade-rise ngắn. Bỏ stagger từng phần tử con:
 * chỉ cần một chuyển động vào cho cả khối, các thẻ không bay vào lần lượt.
 */
export function Reveal({ children, delay = 0, stagger, className }: { children: ReactNode; delay?: number; stagger?: number; className?: string }) {
  if (stagger) return <div className={className}>{children}</div>
  return <div className={cn('animate-fade-up', className)} style={delay ? { animationDelay: `${delay}ms` } : undefined}>{children}</div>
}
