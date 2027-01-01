import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import { AxiosError } from 'axios'
import { NextIntlClientProvider } from 'next-intl'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import en from '../../../../messages/en.json'
import VerifyEmailPage from './page'

const verifyEmail = vi.fn()
const bootstrapSession = vi.fn()

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams('token=from-the-mail') }))
vi.mock('@/services/auth.service', () => ({
  authService: { verifyEmail: (...args: unknown[]) => verifyEmail(...args), me: vi.fn() },
}))
vi.mock('@/services/api', () => ({ bootstrapSession: () => bootstrapSession() }))

const ok = { message: 'Email verified successfully' }

function refused(status: number, detail: string) {
  return Object.assign(new AxiosError(detail), { response: { status, data: { detail } } })
}

function open() {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      <QueryClientProvider client={new QueryClient()}>
        <VerifyEmailPage />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  )
}

const passwordField = () => screen.queryByLabelText(en.accountUi.password)

describe('email verification asks the account holder to prove it', () => {
  beforeEach(() => {
    verifyEmail.mockReset()
    bootstrapSession.mockReset().mockResolvedValue(false)
    document.cookie = 'has-session=; max-age=0'
  })

  it('restores the session and verifies without a password when it matches', async () => {
    document.cookie = 'has-session=1'
    verifyEmail.mockResolvedValue(ok)
    open()
    expect(await screen.findByText(en.accountUi.emailVerified)).toBeInTheDocument()
    expect(bootstrapSession).toHaveBeenCalledOnce()
    expect(verifyEmail).toHaveBeenCalledExactlyOnceWith('from-the-mail')
    expect(passwordField()).not.toBeInTheDocument()
  })

  it('asks for the password without a session, and lets a wrong one be retried', async () => {
    verifyEmail
      .mockRejectedValueOnce(refused(403, 'Enter your account password to verify this email'))
      .mockRejectedValueOnce(refused(403, 'Incorrect password'))
      .mockResolvedValueOnce(ok)
    open()

    const field = await screen.findByLabelText(en.accountUi.password)
    expect(bootstrapSession).not.toHaveBeenCalled()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    const submit = screen.getByRole('button', { name: en.accountUi.verifyEmail })

    fireEvent.change(field, { target: { value: 'WrongPassword1' } })
    fireEvent.click(submit)
    expect(await screen.findByText('Incorrect password')).toBeInTheDocument()

    fireEvent.change(field, { target: { value: 'OwnerPassword123' } })
    fireEvent.click(submit)
    expect(await screen.findByText(en.accountUi.emailVerified)).toBeInTheDocument()
    expect(verifyEmail).toHaveBeenLastCalledWith('from-the-mail', 'OwnerPassword123')
  })

  it('shows a dead link as failed without asking for a password', async () => {
    verifyEmail.mockRejectedValue(refused(400, 'Invalid or expired email verification token'))
    open()
    expect(await screen.findByText(en.accountUi.verificationFailed)).toBeInTheDocument()
    expect(passwordField()).not.toBeInTheDocument()
  })
})
