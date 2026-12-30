'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@/components/common/Button'
import { Modal } from '@/components/common/Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  isLoading?: boolean
  destructive?: boolean
  onConfirm: () => void
  onClose: () => void
}

/** Hộp thoại xác nhận dùng chung. */
export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  isLoading = false,
  destructive = true,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const t = useTranslations('common')
  return (
    <Modal open={open} onClose={onClose} title={title} description={description} className="max-w-md">
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" className="w-auto" onClick={onClose}>
          {t('cancel')}
        </Button>
        <Button
          type="button"
          variant={destructive ? 'destructive' : 'default'}
          className="w-auto"
          isLoading={isLoading}
          onClick={onConfirm}
        >
          {confirmLabel ?? t('confirm')}
        </Button>
      </div>
    </Modal>
  )
}
