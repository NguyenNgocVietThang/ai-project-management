'use client'

import { useTranslations } from 'next-intl'

import { Suspense, useEffect, useRef, useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { CheckCircle2, MailCheck, XCircle } from 'lucide-react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Alert } from '@/components/common/Alert'
import { Button, ButtonLink } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Label } from '@/components/common/Label'
import { Skeleton, SkeletonRegion } from '@/components/ui/Skeleton'
import { bootstrapSession } from '@/services/api'
import { authService } from '@/services/auth.service'
import { hasSessionCookie, useAuthStore } from '@/store/authStore'
import { useApiErrorMessage } from '@/i18n/useApiErrorMessage'

type VerificationState =
  | { status: 'loading' }
  // Link còn dùng được nhưng chưa rõ người mở có giữ tài khoản hay không.
  | { status: 'password'; error?: unknown }
  | { status: 'success' }
  | { status: 'error'; error?: unknown }

/** 403: cần hoặc sai mật khẩu; 429: thử quá nhiều. Cả hai đều còn thử lại được. */
function statusOf(error: unknown): number {
  return axios.isAxiosError(error) ? (error.response?.status ?? 0) : 0
}

function VerifyEmailSkeleton({ label }: { label: string }) {
  return (
    <SkeletonRegion label={label} className="flex flex-col items-center gap-6 text-center">
      <Skeleton className="h-14 w-14 rounded-xl" />
      <div className="flex w-full flex-col items-center gap-2">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
      </div>
    </SkeletonRegion>
  )
}

function VerifyEmailContent() {
  const getApiErrorMessage = useApiErrorMessage()
  const tAccount = useTranslations('accountUi')
  const searchParams = useSearchParams()
  const queryClient = useQueryClient()
  const accessToken = useAuthStore((state) => state.accessToken)
  const setUser = useAuthStore((state) => state.setUser)
  const started = useRef(false)
  const [state, setState] = useState<VerificationState>({ status: 'loading' })
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const token = searchParams.get('token')

  async function succeed() {
    if (useAuthStore.getState().accessToken) {
      try {
        const me = await authService.me()
        setUser(me)
        queryClient.setQueryData(['auth', 'me'], me)
      } catch {
        // Việc xác minh vẫn thành công ngay cả khi làm mới hồ sơ cục bộ thất bại.
      }
    }
    setState({ status: 'success' })
  }

  useEffect(() => {
    if (started.current) return
    started.current = true

    if (!token) {
      setState({ status: 'error' })
      return
    }

    async function verify() {
      // Còn cookie phiên thì khôi phục trước: đúng tài khoản thì không phải gõ mật khẩu.
      if (!useAuthStore.getState().accessToken && hasSessionCookie()) {
        try {
          await bootstrapSession()
        } catch {
          // Không khôi phục được thì hỏi mật khẩu.
        }
      }
      try {
        await authService.verifyEmail(token as string)
        await succeed()
      } catch (error) {
        const status = statusOf(error)
        if (status === 403) setState({ status: 'password' })
        else if (status === 429) setState({ status: 'password', error })
        else setState({ status: 'error', error })
      }
    }

    void verify()
    // Chỉ chạy một lần cho mỗi lần mở trang (ref `started`).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsSubmitting(true)
    try {
      await authService.verifyEmail(token as string, password)
      await succeed()
    } catch (error) {
      const retry = [403, 429].includes(statusOf(error))
      setState({ status: retry ? 'password' : 'error', error })
    } finally {
      setIsSubmitting(false)
    }
  }

  const destination = accessToken ? '/dashboard' : '/login'
  const invalidLink = tAccount('thisVerificationLinkIsInvalidOrHasExpired')

  return (
    <div className="flex flex-col items-center gap-6 text-center" aria-live="polite">
      {state.status === 'loading' ? (
        <Skeleton className="h-14 w-14 rounded-xl" />
      ) : (
        // Ô biểu tượng trạng thái: nền nhạt cùng tông với biểu tượng.
        <span
          className={
            state.status === 'success'
              ? 'flex h-14 w-14 animate-scale-in items-center justify-center rounded-xl bg-success-soft ring-8 ring-success-soft/40'
              : state.status === 'password'
                ? 'flex h-14 w-14 animate-scale-in items-center justify-center rounded-xl bg-warning-soft ring-8 ring-warning-soft/40'
                : 'flex h-14 w-14 animate-scale-in items-center justify-center rounded-xl bg-destructive/10 ring-8 ring-destructive/5'
          }
        >
          {state.status === 'success' && <CheckCircle2 className="h-6 w-6 text-success" aria-hidden="true" />}
          {state.status === 'password' && <MailCheck className="h-6 w-6 text-warning" aria-hidden="true" />}
          {state.status === 'error' && <XCircle className="h-6 w-6 text-destructive" aria-hidden="true" />}
        </span>
      )}

      <div className="space-y-2">
        <h1 className="text-h2 text-foreground">
          {state.status === 'loading' && tAccount('verifyingEmail')}
          {state.status === 'password' && tAccount('verifyYourEmailAddress')}
          {state.status === 'success' && tAccount('emailVerified')}
          {state.status === 'error' && tAccount('verificationFailed')}
        </h1>
        <p className="text-body-sm text-muted-foreground">
          {state.status === 'loading' && tAccount('verifyingYourEmailAddress')}
          {state.status === 'password' && tAccount('enterTheAccountPasswordToConfirmThisEmail')}
          {state.status === 'success' && tAccount('verificationComplete')}
          {state.status === 'error' && (state.error ? getApiErrorMessage(state.error, invalidLink) : invalidLink)}
        </p>
        {state.status === 'error' && accessToken && (
          <p className="text-body-sm text-muted-foreground">
             {tAccount('returnToTheDashboardToRequestAFreshVerificationEmail')} </p>
        )}
      </div>

      {state.status === 'password' && (
        <form onSubmit={submit} className="w-full space-y-4 text-left">
          {state.error ? <Alert>{getApiErrorMessage(state.error)}</Alert> : null}
          <div>
            <Label htmlFor="verify-password"> {tAccount('password')} </Label>
            <Input
              id="verify-password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </div>
          <Button type="submit" size="lg" isLoading={isSubmitting}>
            {tAccount('verifyEmail')}
          </Button>
          <p className="text-body-sm text-muted-foreground">
             {tAccount('onlyEnterAPasswordYouSetYourself')} {' '}
            <Link href="/forgot-password" className="font-medium text-primary underline-offset-4 hover:underline">
               {tAccount('reclaimThisAddressWithForgotPassword')} </Link>
          </p>
        </form>
      )}

      {(state.status === 'success' || state.status === 'error') && (
        <ButtonLink href={destination} size="lg" fullWidth>
          {accessToken ? tAccount('goToDashboard') : state.status === 'success' ? tAccount('signIn') : tAccount('backToSignIn')}
        </ButtonLink>
      )}
    </div>
  )
}

export default function VerifyEmailPage() {
  const tAccount = useTranslations('accountUi')
  return (
    <Suspense
      fallback={<VerifyEmailSkeleton label={tAccount('loadingVerificationLink')} />}
    >
      <VerifyEmailContent />
    </Suspense>
  )
}
