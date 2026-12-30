'use client'

import { notFound, useParams } from 'next/navigation'

/** ID số lấy từ route, hoặc trang 404 nếu nó không phải là số. */
export function useNumericParam(name = 'id'): number {
  const raw = useParams<Record<string, string>>()[name]
  const value = Number(raw)
  if (!Number.isInteger(value) || value <= 0) notFound()
  return value
}
